"""Pruebas de autenticación JWT, hashing PBKDF2 y control de roles (RBAC)."""

from app.models.models import Usuario


def test_login_exitoso_devuelve_jwt(client):
    resp = client.post(
        "/api/v1/auth/login",
        json={"usuario": "naida", "password": "dnaida2026"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["token_type"] == "bearer"
    assert isinstance(data["access_token"], str)
    assert len(data["access_token"].split(".")) == 3
    assert data["nombre"] == "Naida"
    assert data["rol"] == "Administradora"


def test_login_password_incorrecto_devuelve_401(client):
    resp = client.post(
        "/api/v1/auth/login",
        json={"usuario": "naida", "password": "clave-incorrecta"},
    )
    assert resp.status_code == 401


def test_migracion_automatica_password_texto_plano(client, db_session):
    user = db_session.query(Usuario).filter(Usuario.correo == "naida@dnaida.pe").first()
    user.password_hash = "legacy123"
    db_session.commit()

    resp = client.post(
        "/api/v1/auth/login",
        json={"usuario": "naida@dnaida.pe", "password": "legacy123"},
    )
    assert resp.status_code == 200

    db_session.refresh(user)
    assert user.password_hash.startswith("pbkdf2_sha256$")


def test_rutas_protegidas_requieren_token(client):
    assert client.get("/api/v1/productos/").status_code == 401
    assert client.get("/api/v1/ventas/").status_code == 401
    assert client.get("/api/v1/auth/me").status_code == 401


def test_endpoint_me_y_rbac_usuarios(client, admin_headers, taller_headers):
    me_resp = client.get("/api/v1/auth/me", headers=taller_headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["nombre"] == "Carmen"

    # Coordinadora de taller no puede listar usuarios (403)
    forbidden = client.get("/api/v1/auth/usuarios", headers=taller_headers)
    assert forbidden.status_code == 403

    # Administradora sí puede listar usuarios (200)
    ok = client.get("/api/v1/auth/usuarios", headers=admin_headers)
    assert ok.status_code == 200
    assert len(ok.json()) >= 2


def test_crear_usuario_y_cambiar_password(client, admin_headers):
    crear = client.post(
        "/api/v1/auth/usuarios",
        headers=admin_headers,
        json={
            "rol": "Vendedora",
            "nombre": "Lucia",
            "apellido": "Vega",
            "correo": "lucia@dnaida.pe",
            "telefono": "999111222",
            "password": "claveInicial123",
        },
    )
    assert crear.status_code == 201
    assert crear.json()["correo"] == "lucia@dnaida.pe"

    login = client.post(
        "/api/v1/auth/login",
        json={"usuario": "lucia@dnaida.pe", "password": "claveInicial123"},
    )
    assert login.status_code == 200
    lucia_headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    cambio = client.put(
        "/api/v1/auth/cambiar-password",
        headers=lucia_headers,
        json={
            "password_actual": "claveInicial123",
            "password_nueva": "nuevaClave456",
        },
    )
    assert cambio.status_code == 200

    relogin = client.post(
        "/api/v1/auth/login",
        json={"usuario": "lucia@dnaida.pe", "password": "nuevaClave456"},
    )
    assert relogin.status_code == 200
