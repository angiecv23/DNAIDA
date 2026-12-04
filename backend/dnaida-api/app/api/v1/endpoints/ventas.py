from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.venta import VentaCreate, VentaResponse
from app.services.ventas_service import (
    listar_ventas_service,
    obtener_venta_service,
    registrar_venta_service,
)

router = APIRouter()


@router.post("/", response_model=VentaResponse, status_code=201)
def registrar_venta(venta_in: VentaCreate, db: Session = Depends(get_db)):
    return registrar_venta_service(venta_in, db)


@router.get("/", response_model=List[VentaResponse])
def listar_ventas(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return listar_ventas_service(db, skip=skip, limit=limit)


@router.get("/{id_venta}", response_model=VentaResponse)
def obtener_venta(id_venta: int, db: Session = Depends(get_db)):
    return obtener_venta_service(id_venta, db)
