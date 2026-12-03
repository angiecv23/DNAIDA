from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from decimal import Decimal
from app.core.database import get_db
from app.models.models import Venta, DetalleVenta, Producto, CajaRealizacion, AjusteInventario, EstructuraCosto
from app.schemas.venta import VentaCreate, VentaResponse, DetalleVentaResponse
from app.patterns.pricing_strategy import CalculadoraPrecioContext, resolver_estrategia_venta

router = APIRouter()

# 1. Registrar una nueva venta con descuento automático de stock
@router.post("/", response_model=VentaResponse, status_code=201)
def registrar_venta(venta_in: VentaCreate, db: Session = Depends(get_db)):
    if not venta_in.detalles:
        raise HTTPException(status_code=400, detail="La venta debe incluir al menos un producto")

    total_venta = Decimal("0.00")
    detalles_a_guardar = []

    # Validar stock y calcular subtotales antes de guardar
    for item in venta_in.detalles:
        producto = db.query(Producto).filter(Producto.id_producto == item.producto_id).first()
        if not producto:
            raise HTTPException(status_code=404, detail=f"Producto ID {item.producto_id} no encontrado")

        if item.cantidad_piezas <= 0:
            raise HTTPException(status_code=400, detail="La cantidad debe ser mayor a 0")

        if producto.stock_actual < item.cantidad_piezas:
            raise HTTPException(
                status_code=400,
                detail=f"Stock insuficiente para '{producto.nombre}'. Disponible: {producto.stock_actual}"
            )

        if item.precio_unitario is not None:
            precio_aplicado = item.precio_unitario
            sub_total = precio_aplicado * item.cantidad_piezas
        else:
            costo = db.query(EstructuraCosto).filter(EstructuraCosto.articulo == producto.nombre).first()
            estrategia = resolver_estrategia_venta(item.modalidad, item.cantidad_piezas)
            calculadora = CalculadoraPrecioContext(estrategia)
            precio_aplicado, sub_total = calculadora.calcular_subtotal(
                cantidad=item.cantidad_piezas,
                precio_unidad=producto.precio_venta,
                precio_mayor=costo.precio3 if costo else None,
                precio_docena=costo.precio2 if costo else None,
            )
        total_venta += sub_total

        # Descontar stock automáticamente
        producto.stock_actual -= item.cantidad_piezas

        detalles_a_guardar.append({
            "producto_id": producto.id_producto,
            "cantidad_piezas": item.cantidad_piezas,
            "sub_total": sub_total
        })

    # Si se indicó una caja abierta, sumar al esperado según método de pago
    if venta_in.caja_realizacion_id:
        caja = db.query(CajaRealizacion).filter(
            CajaRealizacion.id_caja_realizacion == venta_in.caja_realizacion_id
        ).first()
        if not caja:
            raise HTTPException(status_code=404, detail="Caja no encontrada")
        if caja.estado != "ABIERTA":
            raise HTTPException(status_code=400, detail="La caja seleccionada está cerrada")

        if venta_in.metodo_pago.lower() == "efectivo":
            caja.efectivo_esperado += total_venta
        elif venta_in.metodo_pago.lower() == "yape":
            caja.yape_esperado += total_venta

    # Crear cabecera de Venta
    nueva_venta = Venta(
        total=total_venta,
        metodo_pago=venta_in.metodo_pago,
        usuario_id=venta_in.usuario_id,
        caja_realizacion_id=venta_in.caja_realizacion_id
    )
    db.add(nueva_venta)
    db.flush()

    # Guardar los detalles y registrar en Kárdex
    detalles_creados = []
    for det in detalles_a_guardar:
        nuevo_detalle = DetalleVenta(
            venta_id=nueva_venta.id_venta,
            producto_id=det["producto_id"],
            cantidad_piezas=det["cantidad_piezas"],
            sub_total=det["sub_total"]
        )
        db.add(nuevo_detalle)
        db.add(AjusteInventario(
            producto_id=det["producto_id"],
            usuario_id=venta_in.usuario_id,
            caja_realizacion_id=venta_in.caja_realizacion_id,
            tipo_movimiento="SALIDA",
            cantidad=det["cantidad_piezas"],
            motivo=f"Venta · V-{nueva_venta.id_venta}"
        ))
        detalles_creados.append(nuevo_detalle)

    db.commit()
    db.refresh(nueva_venta)

    return VentaResponse(
        id_venta=nueva_venta.id_venta,
        fecha_venta=nueva_venta.fecha_venta,
        total=nueva_venta.total,
        metodo_pago=nueva_venta.metodo_pago,
        usuario_id=nueva_venta.usuario_id,
        caja_realizacion_id=nueva_venta.caja_realizacion_id,
        detalles=[
            DetalleVentaResponse(
                producto_id=d.producto_id,
                cantidad_piezas=d.cantidad_piezas,
                sub_total=d.sub_total
            ) for d in detalles_creados
        ]
    )

# 2. Listar todas las ventas con sus detalles
@router.get("/", response_model=List[VentaResponse])
def listar_ventas(db: Session = Depends(get_db)):
    ventas = db.query(Venta).order_by(Venta.id_venta.desc()).all()
    resultado = []
    for v in ventas:
        detalles = db.query(DetalleVenta).filter(DetalleVenta.venta_id == v.id_venta).all()
        resultado.append(
            VentaResponse(
                id_venta=v.id_venta,
                fecha_venta=v.fecha_venta,
                total=v.total,
                metodo_pago=v.metodo_pago,
                usuario_id=v.usuario_id,
                caja_realizacion_id=v.caja_realizacion_id,
                detalles=[
                    DetalleVentaResponse(
                        producto_id=d.producto_id,
                        cantidad_piezas=d.cantidad_piezas,
                        sub_total=d.sub_total
                    ) for d in detalles
                ]
            )
        )
    return resultado

# 3. Obtener el detalle de una venta específica por ID
@router.get("/{id_venta}", response_model=VentaResponse)
def obtener_venta(id_venta: int, db: Session = Depends(get_db)):
    venta = db.query(Venta).filter(Venta.id_venta == id_venta).first()
    if not venta:
        raise HTTPException(status_code=404, detail="Venta no encontrada")

    detalles = db.query(DetalleVenta).filter(DetalleVenta.venta_id == id_venta).all()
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
                sub_total=d.sub_total
            ) for d in detalles
        ]
    )
