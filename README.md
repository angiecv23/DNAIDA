# DNAIDA

Sistema web de gestión para el negocio **D'Naida** (Angular 21 + FastAPI + PostgreSQL 18).

## Estructura del repositorio

- `frontend/dnaida-web`: Aplicación web en **Angular 21** (con Vitest para pruebas unitarias).
- `backend/dnaida-api`: API REST en **FastAPI** + **SQLAlchemy** (`psycopg2-binary`).
- `database/`: Respaldo del esquema PostgreSQL (`respaldo_dnaida.sql`).
- `pruebas/`: Pruebas funcionales, de rendimiento e integración.

---

## Guía rápida para colaboradores

### 1. Base de datos (PostgreSQL 18)
1. Asegúrate de tener PostgreSQL corriendo en el puerto `5432` (usuario `postgres`, contraseña `postgres`).
2. Crea la base de datos e importa el esquema inicial:
   ```powershell
   createdb -h localhost -p 5432 -U postgres dnaida_db
   psql -h localhost -p 5432 -U postgres -d dnaida_db -f database/respaldo_dnaida.sql
   ```
   > Al iniciar el backend por primera vez, SQLAlchemy crea automáticamente las tablas adicionales (`egreso_caja`, `estructura_costo`) y `app/core/seed.py` inserta los datos iniciales si la base está vacía.

### 2. Backend (`backend/dnaida-api`)
```powershell
cd backend/dnaida-api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
- Documentación interactiva (Swagger UI): `http://127.0.0.1:8000/docs`
- Healthcheck: `GET http://127.0.0.1:8000/api/v1/health`
- Pruebas del backend (`pytest`):
  ```powershell
  pip install -r requirements-dev.txt
  pytest -v
  ```

#### Seguridad y variables de entorno (`.env`)
- `CORS_ORIGINS`: orígenes permitidos separados por coma (por defecto incluye `https://dnaidaweb.netlify.app` y `http://localhost:4200`).
- `JWT_SECRET_KEY`: clave secreta para firmar tokens JWT (`Bearer`). **Obligatorio cambiar en producción (Render).**
- `JWT_EXPIRE_MINUTES`: duración de la sesión en minutos (por defecto `480`).
- `GEMINI_API_KEY`: clave de [Google AI Studio](https://aistudio.google.com/apikey) (`GEMINI_MODEL=gemini-3.5-flash-lite`). Si se deja vacía, funciona en modo local con datos reales de PostgreSQL.
- `WHATSAPP_MODE=link`: genera enlaces directos `https://wa.me/...` sin costo (puede cambiarse a `twilio` o `meta` con credenciales y firma de webhook `WHATSAPP_APP_SECRET` / `TWILIO_AUTH_TOKEN`).

#### Endpoints principales (`/api/v1`)
- `/auth`: `POST /login` (devuelve JWT), `GET /me`, `GET /usuarios` (solo `Administradora`)
- `/productos`: CRUD (paginado), `/alertas/stock-bajo`, `/ajustes`, `/{id}/kardex`
- `/clientes` y `/proveedores`: CRUD completo
- `/ventas`: `GET /` (paginado), `POST /` (actualiza stock con bloqueo por fila y registra salida en Kárdex), `GET /{id}`
- `/caja`: `GET /`, `GET /abierta`, `POST /abrir`, `PUT /{id}/cerrar`, `GET /denominaciones`, `GET /egresos`, `POST /egresos`
- `/cambios`: `GET /` (paginado), `POST /`
- `/produccion`: `GET /talleres`, `GET /lotes`, `POST /lotes`, `PUT /lotes/{id}/estado`, `POST /lotes/{id}/recepcion`
- `/costos`: `GET /`, `PUT /{codigo}` (upsert)
- `/insumos`, `/compras`, `/pedidos-provincia`, `/reportes/resumen`, `/reportes/generar/{tipo}`
- `/asistente`: `POST /preguntar` (Gemini + PostgreSQL anti-alucinación), `POST /proveedores/consultar-whatsapp`, `GET /whatsapp/mensajes`

### 3. Frontend (`frontend/dnaida-web`)
```powershell
cd frontend/dnaida-web
npm install
npm start
```
- Aplicación web: `http://localhost:4200/` (en desarrollo apunta a `http://127.0.0.1:8000/api/v1` vía `environment.development.ts`, y en producción a `https://dnaida.onrender.com/api/v1`).
- Pruebas unitarias: `npm test -- --watch=false`
- Build de producción: `npm run build`

### 4. Integración continua (CI)
El workflow `.github/workflows/ci.yml` ejecuta automáticamente `pytest`, `npm test` y `npm run build` en cada `push` y `pull_request` hacia `main`.
