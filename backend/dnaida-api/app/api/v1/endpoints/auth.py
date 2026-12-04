from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.core.database import get_db
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    require_roles,
    verify_password,
)
from app.models.models import Usuario

router = APIRouter()

class LoginRequest(BaseModel):
    usuario: str
    password: str

class UsuarioResponse(BaseModel):
    id_usuario: int
    rol: str
    nombre: str
    apellido: str
    correo: str
    telefono: Optional[str] = None

    class Config:
        from_attributes = True

class UsuarioCreate(BaseModel):
    rol: str
    nombre: str
    apellido: str
    correo: str
    telefono: Optional[str] = None
    password: str

class UsuarioUpdate(BaseModel):
    rol: Optional[str] = None
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    telefono: Optional[str] = None
    password: Optional[str] = None

class CambiarPasswordRequest(BaseModel):
    password_actual: str
    password_nueva: str

@router.post("/login")
def login(datos: LoginRequest, db: Session = Depends(get_db)):
    ident = datos.usuario.strip().lower()
    user = db.query(Usuario).filter(
        (Usuario.correo.ilike(ident)) | (Usuario.nombre.ilike(ident))
    ).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales incorrectas")

    is_valid, needs_rehash = verify_password(datos.password, user.password_hash)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales incorrectas")

    if needs_rehash:
        user.password_hash = hash_password(datos.password)
        db.commit()

    access_token = create_access_token(
        user_id=user.id_usuario,
        rol=user.rol,
        nombre=user.nombre,
        correo=user.correo,
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "id_usuario": user.id_usuario,
        "nombre": user.nombre,
        "apellido": user.apellido,
        "rol": user.rol,
        "correo": user.correo
    }

@router.get("/me", response_model=UsuarioResponse)
def obtener_usuario_actual(current_user: Usuario = Depends(get_current_user)):
    return current_user

@router.get("/usuarios", response_model=List[UsuarioResponse])
def listar_usuarios(
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("Administradora")),
):
    return db.query(Usuario).all()

@router.post("/usuarios", response_model=UsuarioResponse, status_code=201)
def crear_usuario(
    datos: UsuarioCreate,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("Administradora")),
):
    correo_norm = datos.correo.strip().lower()
    existe = db.query(Usuario).filter(Usuario.correo.ilike(correo_norm)).first()
    if existe:
        raise HTTPException(status_code=400, detail="Ya existe un usuario registrado con ese correo")
    if len(datos.password.strip()) < 6:
        raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 6 caracteres")

    nuevo = Usuario(
        rol=datos.rol.strip(),
        nombre=datos.nombre.strip(),
        apellido=datos.apellido.strip(),
        correo=correo_norm,
        telefono=datos.telefono.strip() if datos.telefono else None,
        password_hash=hash_password(datos.password.strip()),
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo

@router.put("/usuarios/{id_usuario}", response_model=UsuarioResponse)
def actualizar_usuario(
    id_usuario: int,
    datos: UsuarioUpdate,
    db: Session = Depends(get_db),
    _admin: Usuario = Depends(require_roles("Administradora")),
):
    user = db.query(Usuario).filter(Usuario.id_usuario == id_usuario).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    cambios = datos.model_dump(exclude_unset=True)
    nueva_pass = cambios.pop("password", None)
    for key, value in cambios.items():
        setattr(user, key, value)
    if nueva_pass:
        if len(nueva_pass.strip()) < 6:
            raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 6 caracteres")
        user.password_hash = hash_password(nueva_pass.strip())

    db.commit()
    db.refresh(user)
    return user

@router.put("/cambiar-password")
def cambiar_password(
    datos: CambiarPasswordRequest,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    is_valid, _ = verify_password(datos.password_actual, current_user.password_hash)
    if not is_valid:
        raise HTTPException(status_code=400, detail="La contraseña actual es incorrecta")
    if len(datos.password_nueva.strip()) < 6:
        raise HTTPException(status_code=400, detail="La nueva contraseña debe tener al menos 6 caracteres")

    current_user.password_hash = hash_password(datos.password_nueva.strip())
    db.commit()
    return {"mensaje": "Contraseña actualizada correctamente"}
