from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from typing import List
from app.core.database import get_db
from app.models.models import AgenciaTransporte, DetalleVenta, PedidoProvincia, Venta, Cliente
from app.schemas.provincia import (
    AgenciaCreate,
    AgenciaResponse,
    PedidoProvinciaCreate,
    PedidoProvinciaDirectoCreate,
    PedidoProvinciaEstadoUpdate,
    PedidoProvinciaResponse
)

router = APIRouter()

# --- ENDPOINTS DE AGENCIAS DE TRANSPORTE ---
@router.get("/agencias", response_model=List[AgenciaResponse])
def listar_agencias(db: Session = Depends(get_db)):
    return db.query(AgenciaTransporte).all()

@router.post("/agencias", response_model=AgenciaResponse, status_code=201)
def crear_agencia(agencia: AgenciaCreate, db: Session = Depends(get_db)):
    nueva_agencia = AgenciaTransporte(**agencia.model_dump())
    db.add(nueva_agencia)
    db.commit()
    db.refresh(nueva_agencia)
    return nueva_agencia

# --- ENDPOINTS DE PEDIDOS A PROVINCIA ---
@router.get("/", response_model=List[PedidoProvinciaResponse])
def listar_pedidos_provincia(db: Session = Depends(get_db)):
    return db.query(PedidoProvincia).all()

@router.post("/", response_model=PedidoProvinciaResponse, status_code=201)
def registrar_pedido_provincia(pedido: PedidoProvinciaCreate, db: Session = Depends(get_db)):
    # Verificar existencia de Venta, Cliente y Agencia
    venta = db.query(Venta).filter(Venta.id_venta == pedido.venta_id).first()
    if not venta:
        raise HTTPException(status_code=404, detail="La venta indicada no existe")

    existe_pedido = db.query(PedidoProvincia).filter(PedidoProvincia.venta_id == pedido.venta_id).first()
    if existe_pedido:
        raise HTTPException(status_code=400, detail="Esta venta ya tiene un envío a provincia registrado")

    cliente = db.query(Cliente).filter(Cliente.id_cliente == pedido.cliente_id).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")

    agencia = db.query(AgenciaTransporte).filter(AgenciaTransporte.id_agencia == pedido.agencia_transporte_id).first()
    if not agencia:
        raise HTTPException(status_code=404, detail="Agencia de transporte no encontrada")

    nuevo_pedido = PedidoProvincia(**pedido.model_dump())
    
    # Incrementar contador histórico de pedidos del cliente
    cliente.total_pedidos = (cliente.total_pedidos or 0) + 1

    db.add(nuevo_pedido)
    db.commit()
    db.refresh(nuevo_pedido)
    return nuevo_pedido

@router.put("/{venta_id}/estado", response_model=PedidoProvinciaResponse)
def actualizar_estado_envio(venta_id: int, datos: PedidoProvinciaEstadoUpdate, db: Session = Depends(get_db)):
    pedido = db.query(PedidoProvincia).filter(PedidoProvincia.venta_id == venta_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido a provincia no encontrado")

    estado = datos.estado_envio.upper()
    pedido.estado_envio = estado

    if estado == "EMBARCADO" and not datos.fecha_embarque:
        pedido.fecha_embarque = func.now()
    elif datos.fecha_embarque:
        pedido.fecha_embarque = datos.fecha_embarque

    if estado == "ENTREGADO" and not datos.fecha_llegada:
        pedido.fecha_llegada = func.now()
    elif datos.fecha_llegada:
        pedido.fecha_llegada = datos.fecha_llegada

    db.commit()
    db.refresh(pedido)
    return pedido


@router.post("/directo", response_model=PedidoProvinciaResponse, status_code=201)
def registrar_pedido_provincia_directo(datos: PedidoProvinciaDirectoCreate, db: Session = Depends(get_db)):
    cliente = db.query(Cliente).filter(Cliente.id_cliente == datos.cliente_id).first()
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")

    agencia = db.query(AgenciaTransporte).filter(
        AgenciaTransporte.id_agencia == datos.agencia_transporte_id
    ).first()
    if not agencia:
        raise HTTPException(status_code=404, detail="Agencia de transporte no encontrada")

    nueva_venta = Venta(
        total=datos.total,
        metodo_pago=datos.metodo_pago,
        usuario_id=datos.usuario_id,
        caja_realizacion_id=datos.caja_realizacion_id,
    )
    db.add(nueva_venta)
    db.flush()

    if datos.producto_id:
        db.add(
            DetalleVenta(
                venta_id=nueva_venta.id_venta,
                producto_id=datos.producto_id,
                cantidad_piezas=datos.cantidad_piezas,
                sub_total=datos.total,
            )
        )

    nuevo_pedido = PedidoProvincia(
        venta_id=nueva_venta.id_venta,
        agencia_transporte_id=datos.agencia_transporte_id,
        cliente_id=datos.cliente_id,
        estado_envio=datos.estado_envio.upper(),
    )
    cliente.total_pedidos = (cliente.total_pedidos or 0) + 1

    db.add(nuevo_pedido)
    db.commit()
    db.refresh(nuevo_pedido)
    return nuevo_pedido


@router.delete("/{venta_id}", status_code=204)
def eliminar_pedido_provincia(venta_id: int, db: Session = Depends(get_db)):
    pedido = db.query(PedidoProvincia).filter(PedidoProvincia.venta_id == venta_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido a provincia no encontrado")
    db.delete(pedido)
    db.commit()
    return None
