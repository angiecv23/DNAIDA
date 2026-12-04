from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Producto, AjusteInventario
from app.schemas.producto import (
    ProductoCreate,
    ProductoUpdate,
    ProductoResponse,
    AjusteInventarioCreate,
    AjusteInventarioResponse
)

router = APIRouter()

# 1. Listar todos los productos
@router.get("/", response_model=List[ProductoResponse])
def listar_productos(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=200, ge=1, le=500),
    db: Session = Depends(get_db),
):
    return db.query(Producto).offset(skip).limit(limit).all()

# 2. Listar productos con stock bajo (alertas)
@router.get("/alertas/stock-bajo", response_model=List[ProductoResponse])
def productos_stock_bajo(db: Session = Depends(get_db)):
    return db.query(Producto).filter(Producto.stock_actual <= Producto.stock_minimo).all()

# 3. Obtener un producto por ID
@router.get("/{id_producto}", response_model=ProductoResponse)
def obtener_producto(id_producto: int, db: Session = Depends(get_db)):
    producto = db.query(Producto).filter(Producto.id_producto == id_producto).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return producto

# 4. Crear un nuevo producto
@router.post("/", response_model=ProductoResponse, status_code=201)
def crear_producto(producto: ProductoCreate, db: Session = Depends(get_db)):
    existe = db.query(Producto).filter(Producto.codigo == producto.codigo).first()
    if existe:
        raise HTTPException(status_code=400, detail="Ya existe un producto con ese código")
    
    nuevo_producto = Producto(**producto.model_dump())
    db.add(nuevo_producto)
    db.commit()
    db.refresh(nuevo_producto)
    return nuevo_producto

# 5. Actualizar datos de un producto
@router.put("/{id_producto}", response_model=ProductoResponse)
def actualizar_producto(id_producto: int, datos: ProductoUpdate, db: Session = Depends(get_db)):
    producto = db.query(Producto).filter(Producto.id_producto == id_producto).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    
    for key, value in datos.model_dump(exclude_unset=True).items():
        setattr(producto, key, value)
    
    db.commit()
    db.refresh(producto)
    return producto

# 6. Registrar entrada/salida manual (Kárdex / Ajuste de inventario)
@router.post("/ajustes", response_model=AjusteInventarioResponse, status_code=201)
def registrar_ajuste_inventario(ajuste: AjusteInventarioCreate, db: Session = Depends(get_db)):
    producto = db.query(Producto).filter(Producto.id_producto == ajuste.producto_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    
    tipo = ajuste.tipo_movimiento.upper()
    if tipo == "ENTRADA":
        producto.stock_actual += ajuste.cantidad
    elif tipo in ["SALIDA", "MERMA"]:
        if producto.stock_actual < ajuste.cantidad:
            raise HTTPException(status_code=400, detail="Stock insuficiente para realizar la salida")
        producto.stock_actual -= ajuste.cantidad
    else:
        raise HTTPException(status_code=400, detail="Tipo de movimiento inválido (use ENTRADA, SALIDA o MERMA)")
    
    nuevo_ajuste = AjusteInventario(
        producto_id=ajuste.producto_id,
        usuario_id=ajuste.usuario_id,
        tipo_movimiento=tipo,
        cantidad=ajuste.cantidad,
        motivo=ajuste.motivo
    )
    db.add(nuevo_ajuste)
    db.commit()
    db.refresh(nuevo_ajuste)
    return nuevo_ajuste

# 7. Ver historial de movimientos (Kárdex) de un producto
@router.get("/{id_producto}/kardex", response_model=List[AjusteInventarioResponse])
def ver_kardex_producto(id_producto: int, db: Session = Depends(get_db)):
    return db.query(AjusteInventario).filter(AjusteInventario.producto_id == id_producto).all()
