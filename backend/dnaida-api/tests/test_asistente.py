"""Pruebas para el Asistente IA (protección JWT, contexto acotado y anti-alucinación)."""

from app.api.v1.endpoints.asistente import construir_contexto_bd
from app.patterns.ia_adapter import MENSAJE_SIN_DATOS


def test_asistente_requiere_autenticacion(client):
    resp = client.post("/api/v1/asistente/preguntar", json={"pregunta": "¿Qué stock tenemos?"})
    assert resp.status_code == 401


def test_asistente_responde_stock_real_y_rechaza_fuera_de_dominio(client, admin_headers, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    ok = client.post(
        "/api/v1/asistente/preguntar",
        headers=admin_headers,
        json={"pregunta": "¿Cuál es el stock de productos?"},
    )
    assert ok.status_code == 200
    assert "Body de algodón" in ok.json()["respuesta"]

    fuera = client.post(
        "/api/v1/asistente/preguntar",
        headers=admin_headers,
        json={"pregunta": "¿Quién ganó el mundial de fútbol?"},
    )
    assert fuera.status_code == 200
    assert fuera.json()["respuesta"] == MENSAJE_SIN_DATOS


def test_contexto_bd_filtra_tablas_por_intencion(db_session):
    ctx_stock = construir_contexto_bd(db_session, "¿Cómo va el stock del inventario?")
    assert len(ctx_stock["productos"]) > 0
    assert ctx_stock["proveedores"] == []

    ctx_prov = construir_contexto_bd(db_session, "¿Qué proveedores de tela tenemos?")
    assert len(ctx_prov["proveedores"]) > 0
    assert ctx_prov["productos"] == []
