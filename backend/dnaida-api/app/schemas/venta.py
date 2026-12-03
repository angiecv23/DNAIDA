from pydantic import BaseModel
from typing import List, Optional
from decimal import Decimal
from datetime import datetime

# --- DETALLE DE VENTA (Cada producto dentro de la boleta) ---
class DetalleVentaCreate(BaseModel):
    producto_id: int
    cantidad_piezas: int
    precio_unitario: Optional[Decimal] = None
    modalidad: Optional[str] = None  # "UNIDAD", "MAYOR", "DOCENA"

class DetalleVentaResponse(BaseModel):
    producto_id: int
    cantidad_piezas: int
    sub_total: Decimal

    class Config:
        from_attributes = True

# --- VENTA PRINCIPAL ---
class VentaCreate(BaseModel):
    metodo_pago: str  # "Efectivo" o "Yape"
    usuario_id: Optional[int] = None
    caja_realizacion_id: Optional[int] = None
    detalles: List[DetalleVentaCreate]

class VentaResponse(BaseModel):
    id_venta: int
    fecha_venta: datetime
    total: Decimal
    metodo_pago: str
    usuario_id: Optional[int] = None
    caja_realizacion_id: Optional[int] = None
    detalles: List[DetalleVentaResponse] = []

    class Config:
        from_attributes = True
