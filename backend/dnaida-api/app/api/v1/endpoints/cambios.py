from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, selectinload
from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from datetime import datetime
from app.core.database import get_db
from app.models.models import CambioMercaderia, DetalleDevolucion, Producto, Venta, AjusteInventario

router = APIRouter()

class CambioCreate(BaseModel):
    venta_id: int
    producto_devuelto_id: int
    producto_nuevo_id: int
    cantidad_devuelta: int = 1
    precio_unit_devuelto: Decimal
    cantidad_nueva: int = 1
    precio_unit_nuevo: Decimal
    metodo_pago: Optional[str] = "Efectivo"
    observacion: Optional[str] = None
    usuario_id: Optional[int] = 1

class CambioResponse(BaseModel):
    id_cambio_mercaderia: int
    fecha_cambio: datetime
    diferencia_monto: Decimal
    tipo_diferencia: str
    metodo_pago: Optional[str] = None
    observacion: Optional[str] = None
    venta_id: int
    producto_devuelto_id: Optional[int] = None
    producto_nuevo_id: Optional[int] = None
    precio_unit_devuelto: Optional[Decimal] = None
    precio_unit_nuevo: Optional[Decimal] = None

@router.get("/", response_model=List[CambioResponse])
def listar_cambios(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    cambios = (
        db.query(CambioMercaderia)
        .options(selectinload(CambioMercaderia.devoluciones))
        .order_by(CambioMercaderia.id_cambio_mercaderia.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    resultado = []
    for c in cambios:
        det = c.devoluciones[0] if c.devoluciones else None
        resultado.append(
            CambioResponse(
                id_cambio_mercaderia=c.id_cambio_mercaderia,
                fecha_cambio=c.fecha_cambio,
                diferencia_monto=c.diferencia_monto,
                tipo_diferencia=c.tipo_diferencia or "CAMBIO",
                metodo_pago=c.metodo_pago,
                observacion=c.observacion,
                venta_id=c.venta_id,
                producto_devuelto_id=det.producto_devuelto_id if det else None,
                producto_nuevo_id=det.producto_nuevo_id if det else None,
                precio_unit_devuelto=det.precio_unit_devuelto if det else None,
                precio_unit_nuevo=det.precio_unit_nuevo if det else None,
            )
        )
    return resultado

@router.post("/", response_model=CambioResponse, status_code=201)
def registrar_cambio(datos: CambioCreate, db: Session = Depends(get_db)):
    venta = db.query(Venta).filter(Venta.id_venta == datos.venta_id).first()
    if not venta:
        raise HTTPException(status_code=404, detail="Venta original no encontrada")

    prod_dev = db.query(Producto).filter(Producto.id_producto == datos.producto_devuelto_id).first()
    prod_new = db.query(Producto).filter(Producto.id_producto == datos.producto_nuevo_id).first()
    if not prod_dev or not prod_new:
        raise HTTPException(status_code=404, detail="Producto devuelto o nuevo no encontrado")

    if prod_new.stock_actual < datos.cantidad_nueva:
        raise HTTPException(status_code=400, detail="Stock insuficiente para la nueva prenda")

    diferencia = (datos.precio_unit_nuevo * datos.cantidad_nueva) - (datos.precio_unit_devuelto * datos.cantidad_devuelta)
    tipo_dif = "COBRO" if diferencia > 0 else "VALE" if diferencia < 0 else "PAREJO"

    prod_dev.stock_actual += datos.cantidad_devuelta
    prod_new.stock_actual -= datos.cantidad_nueva

    cambio = CambioMercaderia(
        diferencia_monto=diferencia,
        tipo_diferencia=tipo_dif,
        metodo_pago=datos.metodo_pago,
        observacion=datos.observacion,
        venta_id=datos.venta_id,
        usuario_id=datos.usuario_id
    )
    db.add(cambio)
    db.flush()

    det = DetalleDevolucion(
        id_cambio_mercaderia=cambio.id_cambio_mercaderia,
        producto_devuelto_id=prod_dev.id_producto,
        producto_nuevo_id=prod_new.id_producto,
        cantidad_devuelta=datos.cantidad_devuelta,
        precio_unit_devuelto=datos.precio_unit_devuelto,
        cantidad_nueva=datos.cantidad_nueva,
        precio_unit_nuevo=datos.precio_unit_nuevo
    )
    db.add(det)

    db.add(AjusteInventario(
        producto_id=prod_dev.id_producto,
        usuario_id=datos.usuario_id,
        tipo_movimiento="CAMBIO",
        cantidad=datos.cantidad_devuelta,
        motivo=f"Devolución · Cambio #{cambio.id_cambio_mercaderia}"
    ))
    db.add(AjusteInventario(
        producto_id=prod_new.id_producto,
        usuario_id=datos.usuario_id,
        tipo_movimiento="SALIDA",
        cantidad=datos.cantidad_nueva,
        motivo=f"Entrega · Cambio #{cambio.id_cambio_mercaderia}"
    ))

    db.commit()
    db.refresh(cambio)

    return CambioResponse(
        id_cambio_mercaderia=cambio.id_cambio_mercaderia,
        fecha_cambio=cambio.fecha_cambio,
        diferencia_monto=cambio.diferencia_monto,
        tipo_diferencia=cambio.tipo_diferencia,
        metodo_pago=cambio.metodo_pago,
        observacion=cambio.observacion,
        venta_id=cambio.venta_id,
        producto_devuelto_id=prod_dev.id_producto,
        producto_nuevo_id=prod_new.id_producto,
        precio_unit_devuelto=datos.precio_unit_devuelto,
        precio_unit_nuevo=datos.precio_unit_nuevo
    )
