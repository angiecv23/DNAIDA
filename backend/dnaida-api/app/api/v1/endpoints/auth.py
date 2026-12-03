from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.core.database import get_db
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
        raise HTTPException(status_code=401, detail="Usuario no registrado")
    return {
        "id_usuario": user.id_usuario,
        "nombre": user.nombre,
        "apellido": user.apellido,
        "rol": user.rol,
        "correo": user.correo
    }

@router.get("/usuarios", response_model=List[UsuarioResponse])
def listar_usuarios(db: Session = Depends(get_db)):
    return db.query(Usuario).all()
