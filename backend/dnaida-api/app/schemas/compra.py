from pydantic import BaseModel
from typing import List, Optional
from decimal import Decimal
from datetime import datetime

# --- ESQUEMAS DE INSUMOS ---
class InsumoBase(BaseModel):
    nombre: str
    color: Optional[str] = None
    unidad_medida: str  # Ej: "Kilos", "Metros", "Conos", "Millares"
    stock_actual: Decimal = Decimal("0.00")
    precio_por_unidad: Decimal

class InsumoCreate(InsumoBase):
    pass

class InsumoUpdate(BaseModel):
    nombre: Optional[str] = None
    color: Optional[str] = None
    unidad_medida: Optional[str] = None
    stock_actual: Optional[Decimal] = None
    precio_por_unidad: Optional[Decimal] = None

class InsumoResponse(InsumoBase):
    id_insumo: int

    class Config:
        from_attributes = True

# --- ESQUEMAS DE COMPRA Y DETALLE ---
class DetalleCompraCreate(BaseModel):
    insumos_id: int
    proveedor_id: int
    cant_por_insumo: Decimal

class DetalleCompraResponse(BaseModel):
    insumos_id: int
    proveedor_id: int
    cant_por_insumo: Decimal
    sub_total: Decimal

    class Config:
        from_attributes = True

class CompraCreate(BaseModel):
    usuario_id: Optional[int] = None
    caja_realizacion_id: Optional[int] = None
    cant_recibidas: int = 0
    cant_devueltas: int = 0
    detalles: List[DetalleCompraCreate]

class CompraResponse(BaseModel):
    id_compra: int
    usuario_id: Optional[int] = None
    caja_realizacion_id: Optional[int] = None
    total: Decimal
    fecha_compra: datetime
    cant_recibidas: int
    cant_devueltas: int
    detalles: List[DetalleCompraResponse] = []

    class Config:
        from_attributes = True
