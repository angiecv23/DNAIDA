"""Pruebas de persistencia para estado activo de clientes/proveedores y pedidos a provincia."""


def test_toggle_activo_cliente_y_proveedor(client, admin_headers):
    clientes = client.get("/api/v1/clientes/", headers=admin_headers).json()
    cid = clientes[0]["id_cliente"]
    assert clientes[0]["activo"] is True

    upd_cli = client.put(
        f"/api/v1/clientes/{cid}",
        headers=admin_headers,
        json={"activo": False},
    )
    assert upd_cli.status_code == 200
    assert upd_cli.json()["activo"] is False

    proveedores = client.get("/api/v1/proveedores/", headers=admin_headers).json()
    pid = proveedores[0]["id_proveedor"]
    assert proveedores[0]["activo"] is True

    upd_prov = client.put(
        f"/api/v1/proveedores/{pid}",
        headers=admin_headers,
        json={"activo": False},
    )
    assert upd_prov.status_code == 200
    assert upd_prov.json()["activo"] is False


def test_crear_y_eliminar_pedido_provincia_directo(client, admin_headers):
    clientes = client.get("/api/v1/clientes/", headers=admin_headers).json()
    agencias = client.get("/api/v1/pedidos-provincia/agencias", headers=admin_headers).json()
    productos = client.get("/api/v1/productos/", headers=admin_headers).json()

    resp = client.post(
        "/api/v1/pedidos-provincia/directo",
        headers=admin_headers,
        json={
            "cliente_id": clientes[0]["id_cliente"],
            "agencia_transporte_id": agencias[0]["id_agencia"],
            "producto_id": productos[0]["id_producto"],
            "cantidad_piezas": 100,
            "total": 2200.00,
            "metodo_pago": "Contra entrega",
            "estado_envio": "PREPARACION",
        },
    )
    assert resp.status_code == 201
    venta_id = resp.json()["venta_id"]

    del_resp = client.delete(
        f"/api/v1/pedidos-provincia/{venta_id}",
        headers=admin_headers,
    )
    assert del_resp.status_code == 204
