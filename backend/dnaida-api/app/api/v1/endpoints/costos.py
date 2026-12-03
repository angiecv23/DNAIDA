from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from app.core.database import get_db
from app.models.models import EstructuraCosto, Producto

router = APIRouter()

class CostoUpdate(BaseModel):
    articulo: Optional[str] = None
    tela: Optional[Decimal] = None
    hilo: Optional[Decimal] = None
    taller: Optional[Decimal] = None
    otros: Optional[Decimal] = None
    precio1: Optional[Decimal] = None
    precio3: Optional[Decimal] = None
    precio2: Optional[Decimal] = None

class CostoResponse(BaseModel):
    codigo: str
    articulo: str
    tela: Decimal
    hilo: Decimal
    taller: Decimal
    otros: Decimal
    precio1: Decimal
    precio3: Decimal
    precio2: Decimal

    class Config:
        from_attributes = True

@router.get("/", response_model=List[CostoResponse])
def listar_costos(db: Session = Depends(get_db)):
    return db.query(EstructuraCosto).order_by(EstructuraCosto.codigo).all()

@router.put("/{codigo}", response_model=CostoResponse)
def actualizar_costo(codigo: str, datos: CostoUpdate, db: Session = Depends(get_db)):
    costo = db.query(EstructuraCosto).filter(EstructuraCosto.codigo == codigo).first()
    if not costo:
        costo = EstructuraCosto(
            codigo=codigo,
            articulo=datos.articulo or codigo,
            tela=datos.tela or Decimal("0"),
            hilo=datos.hilo or Decimal("0"),
            taller=datos.taller or Decimal("0"),
            otros=datos.otros or Decimal("0"),
            precio1=datos.precio1 or Decimal("0"),
            precio3=datos.precio3 or Decimal("0"),
            precio2=datos.precio2 or Decimal("0"),
        )
        db.add(costo)
    else:
        for k, v in datos.model_dump(exclude_unset=True).items():
            setattr(costo, k, v)

    prod = db.query(Producto).filter(Producto.codigo == codigo).first()
    if prod and datos.precio1 is not None:
        prod.precio_venta = datos.precio1

    db.commit()
    db.refresh(costo)
    return costo
