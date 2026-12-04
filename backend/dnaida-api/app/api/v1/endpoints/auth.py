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
