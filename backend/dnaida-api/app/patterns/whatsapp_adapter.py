"""Patrón Estructural: Adapter para comunicación con WhatsApp (Twilio Sandbox o Meta Cloud API)."""

import os
from abc import ABC, abstractmethod
from urllib.parse import quote
import httpx


class WhatsAppPort(ABC):
    @abstractmethod
    def enviar_mensaje(self, telefono: str, mensaje: str) -> dict:
        """Envía un mensaje de texto por WhatsApp y retorna estado normalizado."""
        raise NotImplementedError


def normalizar_telefono_peru(telefono: str) -> str:
    digitos = "".join(ch for ch in telefono if ch.isdigit())
    if len(digitos) == 9 and digitos.startswith("9"):
        return f"51{digitos}"
    return digitos


class TwilioWhatsAppAdapter(WhatsAppPort):
    def __init__(
        self,
        account_sid: str | None = None,
        auth_token: str | None = None,
        from_number: str | None = None,
    ):
        self._sid = (account_sid or os.getenv("TWILIO_ACCOUNT_SID", "")).strip()
        self._token = (auth_token or os.getenv("TWILIO_AUTH_TOKEN", "")).strip()
        self._from = (from_number or os.getenv("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886")).strip()

    def enviar_mensaje(self, telefono: str, mensaje: str) -> dict:
        destino = normalizar_telefono_peru(telefono)
        if not self._sid or not self._token:
            return {
                "enviado": False,
                "estado": "SIMULADO_SIN_CREDENCIALES",
                "telefono": destino,
                "meta_message_id": None,
                "detalle": "Faltan TWILIO_ACCOUNT_SID o TWILIO_AUTH_TOKEN en .env; mensaje registrado localmente.",
            }

        url = f"https://api.twilio.com/2010-04-01/Accounts/{self._sid}/Messages.json"
        to_whatsapp = f"whatsapp:+{destino}"
        from_whatsapp = self._from if self._from.startswith("whatsapp:") else f"whatsapp:{self._from}"

        try:
            with httpx.Client(timeout=15.0) as client:
                resp = client.post(
                    url,
                    auth=(self._sid, self._token),
                    data={"From": from_whatsapp, "To": to_whatsapp, "Body": mensaje},
                )
                data = resp.json()
                if resp.status_code in (200, 201):
                    return {
                        "enviado": True,
                        "estado": "ENVIADO",
                        "telefono": destino,
                        "meta_message_id": data.get("sid"),
                        "detalle": "Mensaje enviado vía Twilio WhatsApp Sandbox.",
                    }
                return {
                    "enviado": False,
                    "estado": "ERROR",
                    "telefono": destino,
                    "meta_message_id": None,
                    "detalle": data.get("message", resp.text),
                }
        except Exception as exc:
            return {
                "enviado": False,
                "estado": "ERROR",
                "telefono": destino,
                "meta_message_id": None,
                "detalle": str(exc),
            }


class MetaWhatsAppCloudAdapter(WhatsAppPort):
    def __init__(self, token: str | None = None, phone_number_id: str | None = None):
        self._token = (token or os.getenv("WHATSAPP_TOKEN", "")).strip()
        self._phone_number_id = (phone_number_id or os.getenv("WHATSAPP_PHONE_NUMBER_ID", "")).strip()

    def enviar_mensaje(self, telefono: str, mensaje: str) -> dict:
        destino = normalizar_telefono_peru(telefono)
        if not self._token or not self._phone_number_id:
            return {
                "enviado": False,
                "estado": "SIMULADO_SIN_CREDENCIALES",
                "telefono": destino,
                "meta_message_id": None,
                "detalle": "Faltan credenciales de Twilio o Meta WhatsApp en .env; mensaje registrado localmente.",
            }

        url = f"https://graph.facebook.com/v21.0/{self._phone_number_id}/messages"
        headers = {
            "Authorization": f"Bearer {self._token}",
            "Content-Type": "application/json",
        }
        payload = {
            "messaging_product": "whatsapp",
            "to": destino,
            "type": "text",
            "text": {"body": mensaje},
        }
        try:
            with httpx.Client(timeout=15.0) as client:
                resp = client.post(url, headers=headers, json=payload)
                data = resp.json()
                if resp.status_code in (200, 201):
                    msg_id = (data.get("messages") or [{}])[0].get("id")
                    return {
                        "enviado": True,
                        "estado": "ENVIADO",
                        "telefono": destino,
                        "meta_message_id": msg_id,
                        "detalle": "Mensaje enviado vía Meta WhatsApp Cloud API.",
                    }
                return {
                    "enviado": False,
                    "estado": "ERROR",
                    "telefono": destino,
                    "meta_message_id": None,
                    "detalle": data.get("error", {}).get("message", resp.text),
                }
        except Exception as exc:
            return {
                "enviado": False,
                "estado": "ERROR",
                "telefono": destino,
                "meta_message_id": None,
                "detalle": str(exc),
            }


class WhatsAppLinkAdapter(WhatsAppPort):
    """Adaptador semiautomático: genera enlace oficial wa.me listo para enviar en 1 clic."""

    def enviar_mensaje(self, telefono: str, mensaje: str) -> dict:
        destino = normalizar_telefono_peru(telefono)
        url = f"https://wa.me/{destino}?text={quote(mensaje)}"
        return {
            "enviado": True,
            "estado": "ENLACE_GENERADO",
            "telefono": destino,
            "meta_message_id": None,
            "whatsapp_url": url,
            "detalle": "Enlace directo de WhatsApp listo para enviar al proveedor.",
        }


def obtener_whatsapp_adapter() -> WhatsAppPort:
    modo = os.getenv("WHATSAPP_MODE", "link").strip().lower()
    if modo == "twilio" and os.getenv("TWILIO_ACCOUNT_SID", "").strip():
        return TwilioWhatsAppAdapter()
    if modo == "meta" and os.getenv("WHATSAPP_TOKEN", "").strip():
        return MetaWhatsAppCloudAdapter()
    return WhatsAppLinkAdapter()
