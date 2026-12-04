from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.core.database import get_db
from app.models.models import Lote, Taller, Producto, AjusteInventario

router = APIRouter()

class LoteCreate(BaseModel):
    producto_id: int
    taller_id: int = 1
    cant_piezas_pedidas: int
    estado: str = "Corte"

class LoteEstadoUpdate(BaseModel):
    estado: str

class LoteRecepcion(BaseModel):
    cantidad_recibida: int
    prendas_observadas: int = 0
    usuario_id: Optional[int] = 1

class LoteResponse(BaseModel):
    id_lote: str
    fecha_recepcion: Optional[datetime] = None
    estado: Optional[str] = None
    cant_piezas_pedidas: Optional[int] = None
    cant_piezas_recibidas: Optional[int] = None
    cant_piezas_devueltas: Optional[int] = None
    producto_id: Optional[int] = None
    taller_id: Optional[int] = None

    class Config:
        from_attributes = True

class TallerResponse(BaseModel):
    id_taller: int
    nombre_encargado: str
    horario: Optional[str] = None
    telefono: Optional[str] = None

    class Config:
        from_attributes = True

@router.get("/talleres", response_model=List[TallerResponse])
def listar_talleres(db: Session = Depends(get_db)):
    return db.query(Taller).all()

@router.get("/lotes", response_model=List[LoteResponse])
def listar_lotes(db: Session = Depends(get_db)):
    return db.query(Lote).order_by(Lote.id_lote.desc()).all()

@router.post("/lotes", response_model=LoteResponse, status_code=201)
def crear_lote(datos: LoteCreate, db: Session = Depends(get_db)):
    prod = db.query(Producto).filter(Producto.id_producto == datos.producto_id).first()
    if not prod:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    count = db.query(Lote).count()
    nuevo_id = f"L-{35 + count:03d}"
    while db.query(Lote).filter(Lote.id_lote == nuevo_id).first():
        count += 1
        nuevo_id = f"L-{35 + count:03d}"

    lote = Lote(
        id_lote=nuevo_id,
        estado=datos.estado,
        cant_piezas_pedidas=datos.cant_piezas_pedidas,
        cant_piezas_recibidas=0,
        cant_piezas_devueltas=0,
        producto_id=datos.producto_id,
        taller_id=datos.taller_id
    )
    db.add(lote)
    db.commit()
    db.refresh(lote)
    return lote

@router.put("/lotes/{id_lote}/estado", response_model=LoteResponse)
def actualizar_estado_lote(id_lote: str, datos: LoteEstadoUpdate, db: Session = Depends(get_db)):
    lote = db.query(Lote).filter(Lote.id_lote == id_lote).first()
    if not lote:
        raise HTTPException(status_code=404, detail="Lote no encontrado")
    lote.estado = datos.estado
    db.commit()
    db.refresh(lote)
    return lote

@router.post("/lotes/{id_lote}/recepcion", response_model=LoteResponse)
def recibir_lote(id_lote: str, datos: LoteRecepcion, db: Session = Depends(get_db)):
    lote = db.query(Lote).filter(Lote.id_lote == id_lote).first()
    if not lote:
        raise HTTPException(status_code=404, detail="Lote no encontrado")

    buenas = max(0, datos.cantidad_recibida - datos.prendas_observadas)
    lote.estado = "Recibido"
    lote.cant_piezas_recibidas = (lote.cant_piezas_recibidas or 0) + buenas
    lote.cant_piezas_devueltas = (lote.cant_piezas_devueltas or 0) + datos.prendas_observadas
    lote.fecha_recepcion = func.now()

    if buenas > 0 and lote.producto_id:
        prod = db.query(Producto).filter(Producto.id_producto == lote.producto_id).first()
        if prod:
            prod.stock_actual = (prod.stock_actual or 0) + buenas
            db.add(AjusteInventario(
                producto_id=prod.id_producto,
                usuario_id=datos.usuario_id,
                tipo_movimiento="ENTRADA",
                cantidad=buenas,
                motivo=f"Entrega · Taller Rosita (lote {lote.id_lote})"
            ))

    db.commit()
    db.refresh(lote)
    return lote


@router.delete("/lotes/{id_lote}", status_code=204)
def eliminar_lote(id_lote: str, db: Session = Depends(get_db)):
    lote = db.query(Lote).filter(Lote.id_lote == id_lote).first()
    if not lote:
        raise HTTPException(status_code=404, detail="Lote no encontrado")
    if (lote.estado or "").lower() == "recibido":
        raise HTTPException(status_code=400, detail="No se puede eliminar un lote que ya fue recibido en inventario")
    db.delete(lote)
    db.commit()
    return None
