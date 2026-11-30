
from fastapi import FastAPI

app = FastAPI(
    title="D'Naida API",
    description="Sistema de gestion comercial de D'Naida",
    version="1.0.0"
)

@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a la API de D'Naida",
        "estado": "Funcionando correctamente"
    }

@app.get("/api/v1/health")
def verificar_estado():
    return {
        "estado": "activo",
        "sistema": "D'Naida"
    }
