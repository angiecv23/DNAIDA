import base64
import hashlib
import hmac
import json
import os
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import (
    Usuario,
    Producto,
    Venta,
    Compra,
    EstructuraCosto,
    Insumos,
    Proveedor,
    InsumosHasProveedor,
    MensajeWhatsApp,
)
from app.patterns.ia_adapter import obtener_asistente_ia
from app.patterns.whatsapp_adapter import obtener_whatsapp_adapter

router = APIRouter()


class PreguntaIARequest(BaseModel):
    pregunta: str


class ConsultaWhatsAppRequest(BaseModel):
    proveedor_id: int
    material: str
    mensaje_personalizado: Optional[str] = None


MAX_CONTEXT_ROWS = 50


def construir_contexto_bd(db: Session, pregunta: str = "") -> dict:
    lower = (pregunta or "").lower()

    pide_productos = any(k in lower for k in ("stock", "producto", "inventario", "prenda", "talla", "color", "precio", "venta"))
    pide_costos = any(k in lower for k in ("costo", "precio", "cotiza", "confecci", "margen", "ganancia", "tela", "hilo", "taller"))
    pide_proveedores = any(k in lower for k in ("proveedor", "whatsapp", "cotiza", "material", "insumo", "compra", "tela", "hilo"))

    # Si la pregunta es general, incluir resumen acotado de cada bloque
    es_general = not (pide_productos or pide_costos or pide_proveedores)
    incluir_productos = pide_productos or es_general
    incluir_costos = pide_costos or es_general
    incluir_proveedores = pide_proveedores or es_general

    ventas_total = db.query(func.coalesce(func.sum(Venta.total), 0)).scalar()
    compras_total = db.query(func.coalesce(func.sum(Compra.total), 0)).scalar()
    total_ventas_count = db.query(Venta).count()
    stock_bajo_count = db.query(Producto).filter(Producto.stock_actual <= Producto.stock_minimo).count()

    contexto: dict = {
        "resumen": {
            "ventas_total": float(ventas_total or 0),
            "compras_total": float(compras_total or 0),
            "total_ventas_count": total_ventas_count,
            "stock_bajo_count": stock_bajo_count,
        },
        "productos": [],
        "estructura_costo": [],
        "insumos": [],
        "proveedores": [],
        "insumos_por_proveedor": [],
        "mensajes_whatsapp": [],
    }

    if incluir_productos:
        productos = db.query(Producto).order_by(Producto.nombre).limit(MAX_CONTEXT_ROWS).all()
        contexto["productos"] = [
            {
                "id_producto": p.id_producto,
                "codigo": p.codigo,
                "nombre": p.nombre,
                "talla": p.talla,
                "color": p.color,
                "stock_actual": p.stock_actual or 0,
                "stock_minimo": p.stock_minimo or 0,
                "precio_venta": float(p.precio_venta or 0),
            }
            for p in productos
        ]

    if incluir_costos:
        costos = db.query(EstructuraCosto).order_by(EstructuraCosto.codigo).limit(MAX_CONTEXT_ROWS).all()
        contexto["estructura_costo"] = [
            {
                "codigo": c.codigo,
                "articulo": c.articulo,
                "tela": float(c.tela or 0),
                "hilo": float(c.hilo or 0),
                "taller": float(c.taller or 0),
                "otros": float(c.otros or 0),
                "precio_unidad": float(c.precio1 or 0),
                "precio_mayor": float(c.precio3 or 0),
                "precio_docena": float(c.precio2 or 0),
            }
            for c in costos
        ]

    if incluir_proveedores:
        insumos = db.query(Insumos).order_by(Insumos.nombre).limit(MAX_CONTEXT_ROWS).all()
        proveedores = db.query(Proveedor).order_by(Proveedor.nombre).limit(MAX_CONTEXT_ROWS).all()
        relaciones = db.query(InsumosHasProveedor).limit(MAX_CONTEXT_ROWS).all()
        mensajes_wa = db.query(MensajeWhatsApp).order_by(MensajeWhatsApp.id_mensaje.desc()).limit(15).all()

        contexto["insumos"] = [
            {
                "id_insumo": i.id_insumo,
                "nombre": i.nombre,
                "unidad": i.unidad_medida,
                "stock_actual": float(i.stock_actual or 0),
                "precio_por_unidad": float(i.precio_por_unidad or 0),
            }
            for i in insumos
        ]
        contexto["proveedores"] = [
            {
                "id_proveedor": pr.id_proveedor,
                "nombre": pr.nombre,
                "telefono": pr.telefono,
                "material": pr.material,
            }
            for pr in proveedores
        ]
        contexto["insumos_por_proveedor"] = [
            {"insumos_id": r.insumos_id, "proveedor_id": r.proveedor_id}
            for r in relaciones
        ]
        contexto["mensajes_whatsapp"] = [
            {
                "id_mensaje": m.id_mensaje,
                "proveedor_id": m.proveedor_id,
                "telefono": m.telefono,
                "direccion": m.direccion,
                "contenido": m.contenido,
                "estado": m.estado,
                "fecha": m.fecha.isoformat() if m.fecha else None,
            }
            for m in mensajes_wa
        ]

    return contexto


@router.post("/preguntar")
def consultar_asistente(
    datos: PreguntaIARequest,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(get_current_user),
):
    pregunta = datos.pregunta.strip()
    contexto = construir_contexto_bd(db, pregunta)
    asistente = obtener_asistente_ia()
    return asistente.consultar(pregunta, contexto)


@router.post("/proveedores/consultar-whatsapp")
def consultar_proveedor_whatsapp(
    datos: ConsultaWhatsAppRequest,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(get_current_user),
):
    proveedor = db.query(Proveedor).filter(Proveedor.id_proveedor == datos.proveedor_id).first()
    if not proveedor:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    if not proveedor.telefono:
        raise HTTPException(status_code=400, detail="El proveedor no tiene un teléfono registrado")

    texto = (
        datos.mensaje_personalizado.strip()
        if datos.mensaje_personalizado
        else f"Hola {proveedor.nombre}, te saluda D'Naida. ¿Nos podrías cotizar el precio actual y disponibilidad de: {datos.material}?"
    )

    wa = obtener_whatsapp_adapter()
    resultado = wa.enviar_mensaje(proveedor.telefono, texto)

    registro = MensajeWhatsApp(
        proveedor_id=proveedor.id_proveedor,
        telefono=resultado["telefono"],
        direccion="SALIENTE",
        contenido=texto,
        estado=resultado["estado"],
        meta_message_id=resultado.get("meta_message_id"),
    )
    db.add(registro)
    db.commit()
    db.refresh(registro)

    return {
        "id_mensaje": registro.id_mensaje,
        "proveedor": proveedor.nombre,
        "telefono": registro.telefono,
        "estado": registro.estado,
        "detalle": resultado["detalle"],
        "whatsapp_url": resultado.get("whatsapp_url"),
        "mensaje": texto,
    }


@router.get("/whatsapp/mensajes")
def listar_mensajes_whatsapp(
    db: Session = Depends(get_db),
    _user: Usuario = Depends(get_current_user),
):
    mensajes = db.query(MensajeWhatsApp).order_by(MensajeWhatsApp.id_mensaje.desc()).limit(30).all()
    return [
        {
            "id_mensaje": m.id_mensaje,
            "proveedor_id": m.proveedor_id,
            "telefono": m.telefono,
            "direccion": m.direccion,
            "contenido": m.contenido,
            "estado": m.estado,
            "fecha": m.fecha.isoformat() if m.fecha else None,
        }
        for m in mensajes
    ]


@router.get("/whatsapp/webhook")
def verificar_webhook_meta(
    hub_mode: Optional[str] = Query(default=None, alias="hub.mode"),
    hub_verify_token: Optional[str] = Query(default=None, alias="hub.verify_token"),
    hub_challenge: Optional[str] = Query(default=None, alias="hub.challenge"),
):
    verify_token = os.getenv("WHATSAPP_VERIFY_TOKEN", "dnaida_webhook_verify")
    if hub_mode == "subscribe" and hub_verify_token == verify_token and hub_challenge:
        return PlainTextResponse(content=hub_challenge, status_code=200)
    raise HTTPException(status_code=403, detail="Token de verificación inválido")


@router.post("/whatsapp/webhook")
async def recibir_webhook_meta(request: Request, db: Session = Depends(get_db)):
    raw_body = await request.body()
    app_secret = os.getenv("WHATSAPP_APP_SECRET", "").strip()
    if app_secret:
        signature_header = request.headers.get("X-Hub-Signature-256", "")
        expected = "sha256=" + hmac.new(
            app_secret.encode("utf-8"), raw_body, hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(signature_header, expected):
            raise HTTPException(status_code=403, detail="Firma de webhook Meta inválida")

    body = json.loads(raw_body.decode("utf-8"))
    guardados = 0
    for entry in body.get("entry", []):
        for change in entry.get("changes", []):
            value = change.get("value", {})
            for msg in value.get("messages", []):
                remitente = msg.get("from", "")
                texto = (msg.get("text") or {}).get("body") or "[Mensaje no textual]"
                ultimos_9 = remitente[-9:] if len(remitente) >= 9 else remitente
                prov = (
                    db.query(Proveedor)
                    .filter(Proveedor.telefono.contains(ultimos_9))
                    .first()
                    if ultimos_9
                    else None
                )
                db.add(
                    MensajeWhatsApp(
                        proveedor_id=prov.id_proveedor if prov else None,
                        telefono=remitente,
                        direccion="ENTRANTE",
                        contenido=texto,
                        estado="RECIBIDO",
                        meta_message_id=msg.get("id"),
                    )
                )
                guardados += 1
    if guardados:
        db.commit()
    return {"status": "ok", "mensajes_recibidos": guardados}


@router.post("/whatsapp/twilio-webhook")
async def recibir_webhook_twilio(request: Request, db: Session = Depends(get_db)):
    form = await request.form()
    twilio_token = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
    if twilio_token:
        signature = request.headers.get("X-Twilio-Signature", "")
        url = str(request.url)
        data_str = url + "".join(f"{k}{form[k]}" for k in sorted(form.keys()))
        expected = base64.b64encode(
            hmac.new(twilio_token.encode("utf-8"), data_str.encode("utf-8"), hashlib.sha1).digest()
        ).decode("ascii")
        if not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=403, detail="Firma de webhook Twilio inválida")

    remitente = str(form.get("From", "")).replace("whatsapp:", "").replace("+", "").strip()
    texto = str(form.get("Body", "")).strip() or "[Mensaje vacío]"
    msg_sid = str(form.get("MessageSid", "")) or None

    ultimos_9 = remitente[-9:] if len(remitente) >= 9 else remitente
    prov = (
        db.query(Proveedor)
        .filter(Proveedor.telefono.contains(ultimos_9))
        .first()
        if ultimos_9
        else None
    )
    db.add(
        MensajeWhatsApp(
            proveedor_id=prov.id_proveedor if prov else None,
            telefono=remitente,
            direccion="ENTRANTE",
            contenido=texto,
            estado="RECIBIDO",
            meta_message_id=msg_sid,
        )
    )
    db.commit()
    return PlainTextResponse(content="<Response></Response>", media_type="application/xml")
