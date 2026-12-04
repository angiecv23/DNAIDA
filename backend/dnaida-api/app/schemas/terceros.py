from pydantic import BaseModel
from typing import Optional

# --- ESQUEMAS DE CLIENTE ---
class ClienteBase(BaseModel):
    nombre: str
    apellido: Optional[str] = None
    telefono: Optional[str] = None
    dni: Optional[str] = None
    ciudad: Optional[str] = None
    ruc: Optional[str] = None
    nombre_negocio: Optional[str] = None
    agencia_preferida_id: Optional[int] = None

class ClienteCreate(ClienteBase):
    pass

class ClienteUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    telefono: Optional[str] = None
    dni: Optional[str] = None
    ciudad: Optional[str] = None
    ruc: Optional[str] = None
    nombre_negocio: Optional[str] = None
    agencia_preferida_id: Optional[int] = None
    activo: Optional[bool] = None

class ClienteResponse(ClienteBase):
    id_cliente: int
    total_pedidos: int = 0
    activo: bool = True

    class Config:
        from_attributes = True

# --- ESQUEMAS DE PROVEEDOR ---
class ProveedorBase(BaseModel):
    nombre: str
    apellido: Optional[str] = None
    ruc: Optional[str] = None
    telefono: Optional[str] = None
    material: Optional[str] = None  # Ej: Tela algodón, botones, etiquetas, hilos

class ProveedorCreate(ProveedorBase):
    pass

class ProveedorUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    ruc: Optional[str] = None
    telefono: Optional[str] = None
    material: Optional[str] = None
    activo: Optional[bool] = None

class ProveedorResponse(ProveedorBase):
    id_proveedor: int
    activo: bool = True

    class Config:
        from_attributes = True
