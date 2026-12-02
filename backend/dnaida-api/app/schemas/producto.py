from pydantic import BaseModel
from typing import Optional
from decimal import Decimal
from datetime import datetime

# --- ESQUEMAS DE PRODUCTO ---
class ProductoBase(BaseModel):
    codigo: str
    nombre: str
    precio_venta: Decimal
    talla: Optional[str] = None
    color: Optional[str] = None
    genero: Optional[str] = None
    tipo: Optional[str] = None
    stock_actual: int = 0
    stock_minimo: int = 5

class ProductoCreate(ProductoBase):
    pass

class ProductoUpdate(BaseModel):
    codigo: Optional[str] = None
    nombre: Optional[str] = None
    precio_venta: Optional[Decimal] = None
    talla: Optional[str] = None
    color: Optional[str] = None
    genero: Optional[str] = None
    tipo: Optional[str] = None
    stock_actual: Optional[int] = None
    stock_minimo: Optional[int] = None

class ProductoResponse(ProductoBase):
    id_producto: int

    class Config:
        from_attributes = True

# --- ESQUEMAS DE AJUSTE DE INVENTARIO (KÁRDEX) ---
class AjusteInventarioCreate(BaseModel):
    producto_id: int
    usuario_id: Optional[int] = None
    tipo_movimiento: str  # "ENTRADA", "SALIDA" o "MERMA"
    cantidad: int
    motivo: str

class AjusteInventarioResponse(AjusteInventarioCreate):
    id_ajuste: int
    fecha_ajuste: datetime

    class Config:
        from_attributes = True
