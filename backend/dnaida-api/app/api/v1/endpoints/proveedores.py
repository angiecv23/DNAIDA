from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Proveedor
from app.schemas.terceros import ProveedorCreate, ProveedorUpdate, ProveedorResponse

router = APIRouter()

# 1. Listar todos los proveedores
@router.get("/", response_model=List[ProveedorResponse])
def listar_proveedores(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=200, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return db.query(Proveedor).offset(skip).limit(limit).all()

# 2. Obtener un proveedor por ID
@router.get("/{id_proveedor}", response_model=ProveedorResponse)
def obtener_proveedor(id_proveedor: int, db: Session = Depends(get_db)):
    proveedor = db.query(Proveedor).filter(Proveedor.id_proveedor == id_proveedor).first()
    if not proveedor:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    return proveedor

# 3. Registrar nuevo proveedor
@router.post("/", response_model=ProveedorResponse, status_code=201)
def crear_proveedor(proveedor: ProveedorCreate, db: Session = Depends(get_db)):
    if proveedor.ruc:
        existe_ruc = db.query(Proveedor).filter(Proveedor.ruc == proveedor.ruc).first()
        if existe_ruc:
            raise HTTPException(status_code=400, detail="Ya existe un proveedor registrado con ese RUC")
    
    nuevo_proveedor = Proveedor(**proveedor.model_dump())
    db.add(nuevo_proveedor)
    db.commit()
    db.refresh(nuevo_proveedor)
    return nuevo_proveedor

# 4. Actualizar datos de un proveedor
@router.put("/{id_proveedor}", response_model=ProveedorResponse)
def actualizar_proveedor(id_proveedor: int, datos: ProveedorUpdate, db: Session = Depends(get_db)):
    proveedor = db.query(Proveedor).filter(Proveedor.id_proveedor == id_proveedor).first()
    if not proveedor:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    
    for key, value in datos.model_dump(exclude_unset=True).items():
        setattr(proveedor, key, value)
    
    db.commit()
    db.refresh(proveedor)
    return proveedor
