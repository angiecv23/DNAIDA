"""Capa de servicio para lógica de negocio de Ventas (stock, kárdex, caja y pricing)."""

from decimal import Decimal
from typing import List

from fastapi import HTTPException
from sqlalchemy.orm import Session, selectinload

from app.models.models import (
    AjusteInventario,
    CajaRealizacion,
    DetalleVenta,
    EstructuraCosto,
    Producto,
    Venta,
)
from app.patterns.pricing_strategy import CalculadoraPrecioContext, resolver_estrategia_venta
from app.schemas.venta import DetalleVentaResponse, VentaCreate, VentaResponse


def _map_venta_response(venta: Venta, detalles: list[DetalleVenta]) -> VentaResponse:
    return VentaResponse(
        id_venta=venta.id_venta,
        fecha_venta=venta.fecha_venta,
        total=venta.total,
        metodo_pago=venta.metodo_pago,
        usuario_id=venta.usuario_id,
        caja_realizacion_id=venta.caja_realizacion_id,
        detalles=[
            DetalleVentaResponse(
                producto_id=d.producto_id,
                cantidad_piezas=d.cantidad_piezas,
                sub_total=d.sub_total,
            )
            for d in detalles
        ],
    )


def registrar_venta_service(venta_in: VentaCreate, db: Session) -> VentaResponse:
    if not venta_in.detalles:
        raise HTTPException(status_code=400, detail="La venta debe incluir al menos un producto")

    total_venta = Decimal("0.00")
    detalles_a_guardar = []

    for item in venta_in.detalles:
        # Bloqueo pesimista por fila en PostgreSQL para evitar condiciones de carrera en stock
        producto = (
            db.query(Producto)
            .filter(Producto.id_producto == item.producto_id)
            .with_for_update()
            .first()
        )
        if not producto:
            raise HTTPException(status_code=404, detail=f"Producto ID {item.producto_id} no encontrado")

        if item.cantidad_piezas <= 0:
            raise HTTPException(status_code=400, detail="La cantidad debe ser mayor a 0")

        if producto.stock_actual < item.cantidad_piezas:
            raise HTTPException(
                status_code=400,
                detail=f"Stock insuficiente para '{producto.nombre}'. Disponible: {producto.stock_actual}",
            )

        if item.precio_unitario is not None:
            sub_total = item.precio_unitario * item.cantidad_piezas
        else:
            costo = (
                db.query(EstructuraCosto)
                .filter(EstructuraCosto.codigo == producto.codigo)
                .first()
            ) or (
                db.query(EstructuraCosto)
                .filter(EstructuraCosto.articulo == producto.nombre)
                .first()
            )
            estrategia = resolver_estrategia_venta(item.modalidad, item.cantidad_piezas)
            calculadora = CalculadoraPrecioContext(estrategia)
            _, sub_total = calculadora.calcular_subtotal(
                cantidad=item.cantidad_piezas,
                precio_unidad=producto.precio_venta,
                precio_mayor=costo.precio3 if costo else None,
                precio_docena=costo.precio2 if costo else None,
            )

        total_venta += sub_total
        producto.stock_actual -= item.cantidad_piezas

        detalles_a_guardar.append(
            {
                "producto_id": producto.id_producto,
                "cantidad_piezas": item.cantidad_piezas,
                "sub_total": sub_total,
            }
        )

    if venta_in.caja_realizacion_id:
        caja = (
            db.query(CajaRealizacion)
            .filter(CajaRealizacion.id_caja_realizacion == venta_in.caja_realizacion_id)
            .with_for_update()
            .first()
        )
        if not caja:
            raise HTTPException(status_code=404, detail="Caja no encontrada")
        if caja.estado != "ABIERTA":
            raise HTTPException(status_code=400, detail="La caja seleccionada está cerrada")

        metodo = (venta_in.metodo_pago or "").lower()
        if metodo == "efectivo":
            caja.efectivo_esperado += total_venta
        elif metodo == "yape":
            caja.yape_esperado += total_venta

    nueva_venta = Venta(
        total=total_venta,
        metodo_pago=venta_in.metodo_pago,
        usuario_id=venta_in.usuario_id,
        caja_realizacion_id=venta_in.caja_realizacion_id,
    )
    db.add(nueva_venta)
    db.flush()

    detalles_creados = []
    for det in detalles_a_guardar:
        nuevo_detalle = DetalleVenta(
            venta_id=nueva_venta.id_venta,
            producto_id=det["producto_id"],
            cantidad_piezas=det["cantidad_piezas"],
            sub_total=det["sub_total"],
        )
        db.add(nuevo_detalle)
        db.add(
            AjusteInventario(
                producto_id=det["producto_id"],
                usuario_id=venta_in.usuario_id,
                caja_realizacion_id=venta_in.caja_realizacion_id,
                tipo_movimiento="SALIDA",
                cantidad=det["cantidad_piezas"],
                motivo=f"Venta · V-{nueva_venta.id_venta}",
            )
        )
        detalles_creados.append(nuevo_detalle)

    db.commit()
    db.refresh(nueva_venta)
    return _map_venta_response(nueva_venta, detalles_creados)


def listar_ventas_service(db: Session, skip: int = 0, limit: int = 100) -> List[VentaResponse]:
    ventas = (
        db.query(Venta)
        .options(selectinload(Venta.detalles))
        .order_by(Venta.id_venta.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_map_venta_response(v, v.detalles) for v in ventas]


def obtener_venta_service(id_venta: int, db: Session) -> VentaResponse:
    venta = (
        db.query(Venta)
        .options(selectinload(Venta.detalles))
        .filter(Venta.id_venta == id_venta)
        .first()
    )
    if not venta:
        raise HTTPException(status_code=404, detail="Venta no encontrada")
    return _map_venta_response(venta, venta.detalles)
