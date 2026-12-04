import os
from contextlib import asynccontextmanager
import sentry_sdk
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db, engine, Base, SessionLocal
from app.core.security import get_current_user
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


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    if engine.dialect.name == "postgresql":
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE cliente ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE"))
            conn.execute(text("ALTER TABLE proveedor ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE"))
    with SessionLocal() as db:
        seed_database(db)
    yield


sentry_dsn = os.getenv("SENTRY_DSN", "").strip()
if sentry_dsn:
    sentry_sdk.init(
        dsn=sentry_dsn,
        traces_sample_rate=float(os.getenv("SENTRY_TRACES_RATE", "0.1")),
    )

app = FastAPI(
    title="D'Naida API",
    description="Sistema de gestion comercial de D'Naida",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins_env = os.getenv(
    "CORS_ORIGINS",
    "https://dnaidaweb.netlify.app,http://localhost:4200,http://127.0.0.1:4200",
)
allow_origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar endpoints (rutas protegidas con JWT salvo login y webhooks)
auth_dependency = [Depends(get_current_user)]

app.include_router(auth.router, prefix="/api/v1/auth", tags=["Autenticación"])
app.include_router(productos.router, prefix="/api/v1/productos", tags=["Productos e Inventario"], dependencies=auth_dependency)
app.include_router(ventas.router, prefix="/api/v1/ventas", tags=["Ventas y Detalles"], dependencies=auth_dependency)
app.include_router(cambios.router, prefix="/api/v1/cambios", tags=["Cambios de Mercadería"], dependencies=auth_dependency)
app.include_router(clientes.router, prefix="/api/v1/clientes", tags=["Clientes"], dependencies=auth_dependency)
app.include_router(proveedores.router, prefix="/api/v1/proveedores", tags=["Proveedores"], dependencies=auth_dependency)
app.include_router(insumos.router, prefix="/api/v1/insumos", tags=["Insumos"], dependencies=auth_dependency)
app.include_router(compras.router, prefix="/api/v1/compras", tags=["Compras"], dependencies=auth_dependency)
app.include_router(caja.router, prefix="/api/v1/caja", tags=["Caja y Arqueo"], dependencies=auth_dependency)
app.include_router(pedidos_provincia.router, prefix="/api/v1/pedidos-provincia", tags=["Pedidos a Provincia"], dependencies=auth_dependency)
app.include_router(produccion.router, prefix="/api/v1/produccion", tags=["Producción y Taller"], dependencies=auth_dependency)
app.include_router(costos.router, prefix="/api/v1/costos", tags=["Costos y Precios"], dependencies=auth_dependency)
app.include_router(reportes.router, prefix="/api/v1/reportes", tags=["Reportes"], dependencies=auth_dependency)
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
