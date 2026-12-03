from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db, engine, Base, SessionLocal
from app.core.seed import seed_database
from app.models import models
from app.api.v1.endpoints import (
    productos,
    ventas,
    clientes,
    proveedores,
    insumos,
    compras,
    caja,
    pedidos_provincia,
    cambios,
    produccion,
    costos,
    auth,
    reportes,
    asistente
)

Base.metadata.create_all(bind=engine)
with SessionLocal() as db:
    seed_database(db)

app = FastAPI(
    title="D'Naida API",
    description="Sistema de gestion comercial de D'Naida",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar endpoints
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Autenticación"])
app.include_router(productos.router, prefix="/api/v1/productos", tags=["Productos e Inventario"])
app.include_router(ventas.router, prefix="/api/v1/ventas", tags=["Ventas y Detalles"])
app.include_router(cambios.router, prefix="/api/v1/cambios", tags=["Cambios de Mercadería"])
app.include_router(clientes.router, prefix="/api/v1/clientes", tags=["Clientes"])
app.include_router(proveedores.router, prefix="/api/v1/proveedores", tags=["Proveedores"])
app.include_router(insumos.router, prefix="/api/v1/insumos", tags=["Insumos"])
app.include_router(compras.router, prefix="/api/v1/compras", tags=["Compras"])
app.include_router(caja.router, prefix="/api/v1/caja", tags=["Caja y Arqueo"])
app.include_router(pedidos_provincia.router, prefix="/api/v1/pedidos-provincia", tags=["Pedidos a Provincia"])
app.include_router(produccion.router, prefix="/api/v1/produccion", tags=["Producción y Taller"])
app.include_router(costos.router, prefix="/api/v1/costos", tags=["Costos y Precios"])
app.include_router(reportes.router, prefix="/api/v1/reportes", tags=["Reportes"])
app.include_router(asistente.router, prefix="/api/v1/asistente", tags=["Asistente IA"])

@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a la API de D'Naida",
        "estado": "Funcionando correctamente"
    }

@app.get("/api/v1/health")
def verificar_estado(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {
            "estado": "activo",
            "sistema": "D'Naida",
            "database": "Conectado a PostgreSQL correctamente"
        }
    except Exception as e:
        return {
            "estado": "error",
            "sistema": "D'Naida",
            "detalle": str(e)
        }
