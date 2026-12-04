from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal

# --- ESQUEMAS DE AGENCIA DE TRANSPORTE ---
class AgenciaBase(BaseModel):
    nombre: str
    direccion: Optional[str] = None
    telefono: Optional[str] = None
    horario: Optional[str] = None

class AgenciaCreate(AgenciaBase):
    pass

class AgenciaResponse(AgenciaBase):
    id_agencia: int

    class Config:
        from_attributes = True

# --- ESQUEMAS DE PEDIDO A PROVINCIA ---
class PedidoProvinciaCreate(BaseModel):
    venta_id: int
    agencia_transporte_id: int
    cliente_id: int
    fecha_embarque: Optional[datetime] = None
    fecha_llegada: Optional[datetime] = None
    estado_envio: str = "PREPARACION"  # PREPARACION, EMBARCADO, ENTREGADO

class PedidoProvinciaDirectoCreate(BaseModel):
    cliente_id: int
    agencia_transporte_id: int
    producto_id: Optional[int] = None
    cantidad_piezas: int = 100
    total: Decimal
    metodo_pago: str = "Contra entrega"
    estado_envio: str = "PREPARACION"
    usuario_id: Optional[int] = 1
    caja_realizacion_id: Optional[int] = None

class PedidoProvinciaEstadoUpdate(BaseModel):
    estado_envio: str
    fecha_embarque: Optional[datetime] = None
    fecha_llegada: Optional[datetime] = None

class PedidoProvinciaResponse(BaseModel):
    venta_id: int
    agencia_transporte_id: int
    cliente_id: int
    fecha_embarque: Optional[datetime] = None
    fecha_llegada: Optional[datetime] = None
    estado_envio: str

    class Config:
        from_attributes = True
