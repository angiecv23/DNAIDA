from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, selectinload
from typing import List
from decimal import Decimal
from app.core.database import get_db
from app.models.models import Compra, InsumosHasProveedor, Insumos, Proveedor
from app.schemas.compra import CompraCreate, CompraResponse, DetalleCompraResponse

router = APIRouter()

# 1. Registrar una compra de insumos (suma stock automáticamente)
@router.post("/", response_model=CompraResponse, status_code=201)
def registrar_compra(compra_in: CompraCreate, db: Session = Depends(get_db)):
    if not compra_in.detalles:
        raise HTTPException(status_code=400, detail="La compra debe tener al menos un insumo")

    total_compra = Decimal("0.00")
    detalles_a_guardar = []

    for item in compra_in.detalles:
        insumo = db.query(Insumos).filter(Insumos.id_insumo == item.insumos_id).first()
        if not insumo:
            raise HTTPException(status_code=404, detail=f"Insumo ID {item.insumos_id} no encontrado")

        proveedor = db.query(Proveedor).filter(Proveedor.id_proveedor == item.proveedor_id).first()
        if not proveedor:
            raise HTTPException(status_code=404, detail=f"Proveedor ID {item.proveedor_id} no encontrado")

        if item.cant_por_insumo <= 0:
            raise HTTPException(status_code=400, detail="La cantidad comprada debe ser mayor a 0")

        sub_total = insumo.precio_por_unidad * item.cant_por_insumo
        total_compra += sub_total

        # Incrementar stock actual del insumo automáticamente
        insumo.stock_actual += item.cant_por_insumo

        detalles_a_guardar.append({
            "insumos_id": insumo.id_insumo,
            "proveedor_id": proveedor.id_proveedor,
            "cant_por_insumo": item.cant_por_insumo,
            "sub_total": sub_total
        })

    nueva_compra = Compra(
        usuario_id=compra_in.usuario_id,
        caja_realizacion_id=compra_in.caja_realizacion_id,
        total=total_compra,
        cant_recibidas=compra_in.cant_recibidas,
        cant_devueltas=compra_in.cant_devueltas
    )
    db.add(nueva_compra)
    db.flush()

    detalles_creados = []
    for det in detalles_a_guardar:
        nuevo_detalle = InsumosHasProveedor(
            compra_id=nueva_compra.id_compra,
            insumos_id=det["insumos_id"],
            proveedor_id=det["proveedor_id"],
            cant_por_insumo=det["cant_por_insumo"],
            sub_total=det["sub_total"]
        )
        db.add(nuevo_detalle)
        detalles_creados.append(nuevo_detalle)

    db.commit()
    db.refresh(nueva_compra)

    return CompraResponse(
        id_compra=nueva_compra.id_compra,
        usuario_id=nueva_compra.usuario_id,
        caja_realizacion_id=nueva_compra.caja_realizacion_id,
        total=nueva_compra.total,
        fecha_compra=nueva_compra.fecha_compra,
        cant_recibidas=nueva_compra.cant_recibidas,
        cant_devueltas=nueva_compra.cant_devueltas,
        detalles=[
            DetalleCompraResponse(
                insumos_id=d.insumos_id,
                proveedor_id=d.proveedor_id,
                cant_por_insumo=d.cant_por_insumo,
                sub_total=d.sub_total
            ) for d in detalles_creados
        ]
    )

# 2. Listar todas las compras registradas (sin N+1 y con paginación)
@router.get("/", response_model=List[CompraResponse])
def listar_compras(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    compras = (
        db.query(Compra)
        .options(selectinload(Compra.detalles))
        .order_by(Compra.id_compra.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [
        CompraResponse(
            id_compra=c.id_compra,
            usuario_id=c.usuario_id,
            caja_realizacion_id=c.caja_realizacion_id,
            total=c.total,
            fecha_compra=c.fecha_compra,
            cant_recibidas=c.cant_recibidas,
            cant_devueltas=c.cant_devueltas,
            detalles=[
                DetalleCompraResponse(
                    insumos_id=d.insumos_id,
                    proveedor_id=d.proveedor_id,
                    cant_por_insumo=d.cant_por_insumo,
                    sub_total=d.sub_total
                ) for d in c.detalles
            ]
        )
        for c in compras
    ]
