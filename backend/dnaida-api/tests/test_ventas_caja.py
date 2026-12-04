"""Pruebas de integración para flujos críticos de Ventas, Stock/Kárdex y Caja."""

from decimal import Decimal


def test_registrar_venta_descuenta_stock_actualiza_kardex_y_caja(client, admin_headers):
    productos = client.get("/api/v1/productos/", headers=admin_headers).json()
    body = next(p for p in productos if p["codigo"] == "BD-001")
    stock_inicial = body["stock_actual"]

    caja_antes = client.get("/api/v1/caja/abierta", headers=admin_headers).json()
    efectivo_antes = Decimal(str(caja_antes["efectivo_esperado"]))

    # 3 piezas de BD-001 aplican precio por mayor (precio3 = 25.00 -> subtotal 75.00)
    venta_resp = client.post(
        "/api/v1/ventas/",
        headers=admin_headers,
        json={
            "metodo_pago": "Efectivo",
            "usuario_id": 1,
            "caja_realizacion_id": caja_antes["id_caja_realizacion"],
            "detalles": [{"producto_id": body["id_producto"], "cantidad_piezas": 3}],
        },
    )
    assert venta_resp.status_code == 201
    venta = venta_resp.json()
    assert Decimal(str(venta["total"])) == Decimal("75.00")

    prod_despues = client.get(f"/api/v1/productos/{body['id_producto']}", headers=admin_headers).json()
    assert prod_despues["stock_actual"] == stock_inicial - 3

    kardex = client.get(f"/api/v1/productos/{body['id_producto']}/kardex", headers=admin_headers).json()
    assert any(m["tipo_movimiento"] == "SALIDA" and m["cantidad"] == 3 for m in kardex)

    caja_despues = client.get("/api/v1/caja/abierta", headers=admin_headers).json()
    assert Decimal(str(caja_despues["efectivo_esperado"])) == efectivo_antes + Decimal("75.00")


def test_venta_stock_insuficiente_devuelve_400(client, admin_headers):
    productos = client.get("/api/v1/productos/", headers=admin_headers).json()
    pijama = next(p for p in productos if p["codigo"] == "PJ-004")

    resp = client.post(
        "/api/v1/ventas/",
        headers=admin_headers,
        json={
            "metodo_pago": "Yape",
            "usuario_id": 1,
            "detalles": [{"producto_id": pijama["id_producto"], "cantidad_piezas": 999}],
        },
    )
    assert resp.status_code == 400
    assert "Stock insuficiente" in resp.json()["detail"]


def test_paginacion_listado_ventas(client, admin_headers):
    resp = client.get("/api/v1/ventas/?skip=0&limit=2", headers=admin_headers)
    assert resp.status_code == 200
    assert len(resp.json()) == 2


def test_egreso_y_cierre_de_caja_calcula_arqueo(client, admin_headers):
    caja_abierta = client.get("/api/v1/caja/abierta", headers=admin_headers).json()
    caja_id = caja_abierta["id_caja_realizacion"]
    efectivo_inicial = Decimal(str(caja_abierta["efectivo_esperado"]))
    yape_inicial = Decimal(str(caja_abierta["yape_esperado"]))

    egreso_resp = client.post(
        "/api/v1/caja/egresos",
        headers=admin_headers,
        json={
            "caja_realizacion_id": caja_id,
            "usuario_id": 1,
            "concepto": "Taller",
            "detalle": "Movilidad taller",
            "importe": 20,
            "pagado_con": "Efectivo de caja",
            "responsable": "Naida",
        },
    )
    assert egreso_resp.status_code == 201

    efectivo_esperado = efectivo_inicial - Decimal("20.00")
    cierre_resp = client.put(
        f"/api/v1/caja/{caja_id}/cerrar",
        headers=admin_headers,
        json={
            "efectivo_contado": float(efectivo_esperado - Decimal("5.00")),
            "yape_contado": float(yape_inicial),
            "motivo_diferencia": "Faltante de S/ 5",
            "detalles_denominacion": [],
        },
    )
    assert cierre_resp.status_code == 200
    cerrada = cierre_resp.json()
    assert cerrada["estado"] == "CERRADA"
    assert Decimal(str(cerrada["diferencia_efectivo"])) == Decimal("-5.00")
    assert Decimal(str(cerrada["diferencia_total"])) == Decimal("-5.00")
