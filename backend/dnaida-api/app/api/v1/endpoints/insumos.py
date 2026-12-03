from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Insumos
from app.schemas.compra import InsumoCreate, InsumoUpdate, InsumoResponse

router = APIRouter()

# 1. Listar todos los insumos
@router.get("/", response_model=List[InsumoResponse])
def listar_insumos(db: Session = Depends(get_db)):
    return db.query(Insumos).all()

# 2. Obtener un insumo por ID
@router.get("/{id_insumo}", response_model=InsumoResponse)
def obtener_insumo(id_insumo: int, db: Session = Depends(get_db)):
    insumo = db.query(Insumos).filter(Insumos.id_insumo == id_insumo).first()
    if not insumo:
        raise HTTPException(status_code=404, detail="Insumo no encontrado")
    return insumo

# 3. Registrar un nuevo insumo
@router.post("/", response_model=InsumoResponse, status_code=201)
def crear_insumo(insumo: InsumoCreate, db: Session = Depends(get_db)):
    nuevo_insumo = Insumos(**insumo.model_dump())
    db.add(nuevo_insumo)
    db.commit()
    db.refresh(nuevo_insumo)
    return nuevo_insumo

# 4. Actualizar un insumo
@router.put("/{id_insumo}", response_model=InsumoResponse)
def actualizar_insumo(id_insumo: int, datos: InsumoUpdate, db: Session = Depends(get_db)):
    insumo = db.query(Insumos).filter(Insumos.id_insumo == id_insumo).first()
    if not insumo:
        raise HTTPException(status_code=404, detail="Insumo no encontrado")
    
    for key, value in datos.model_dump(exclude_unset=True).items():
        setattr(insumo, key, value)
    
    db.commit()
    db.refresh(insumo)
    return insumo
