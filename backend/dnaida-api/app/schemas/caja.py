from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from datetime import datetime

# --- DETALLE DE DENOMINACIONES (Billetes/Monedas) ---
class DetalleCajaCreate(BaseModel):
    tipo_dinero_id: int
    cantidad: int

class DetalleCajaResponse(BaseModel):
    tipo_dinero_id: int
    cantidad: int
    subtotal: Decimal

    class Config:
        from_attributes = True

# --- APERTURA DE CAJA ---
class CajaAperturaCreate(BaseModel):
    usuario_id: Optional[int] = None
    monto_inicial: Decimal = Decimal("0.00")

# --- CIERRE Y ARQUEO DE CAJA ---
class CajaCierreUpdate(BaseModel):
    efectivo_contado: Decimal
    yape_contado: Decimal
    motivo_diferencia: Optional[str] = None
    detalles_denominacion: Optional[List[DetalleCajaCreate]] = []

# --- RESPUESTA DE CAJA ---
class CajaResponse(BaseModel):
    id_caja_realizacion: int
    usuario_id: Optional[int] = None
    monto_inicial: Decimal
    efectivo_esperado: Decimal
    yape_esperado: Decimal
    efectivo_contado: Decimal
    yape_contado: Decimal
    diferencia_efectivo: Decimal
    diferencia_yape: Decimal
    diferencia_total: Decimal
    motivo_diferencia: Optional[str] = None
    estado: str
    monto_final: Decimal
    fecha_apertura: datetime
    fecha_cierre: Optional[datetime] = None

    class Config:
        from_attributes = True
