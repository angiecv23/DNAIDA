"""Patrón Estructural: Adapter para integrar proveedores de IA sin acoplar el backend."""

import json
import os
from abc import ABC, abstractmethod
import httpx

MENSAJE_SIN_DATOS = (
    "Tu pregunta no la puedo realizar porque no cuento con esa información "
    "desde la base de datos."
)

SYSTEM_PROMPT_DNAIDA = (
    "Eres el asistente inteligente de gestión comercial del negocio D'Naida.\n"
    "REGLAS ESTRICTAS ANTI-ALUCINACIÓN:\n"
    "1. SOLO puedes responder utilizando los datos reales entregados en el bloque CONTEXTO_POSTGRESQL.\n"
    "2. Está terminantemente PROHIBIDO inventar productos, precios, cantidades de stock, ventas, proveedores o fechas.\n"
    "3. Si la pregunta solicita información que no existe en CONTEXTO_POSTGRESQL o no puede calcularse de forma exacta con esos datos, "
    f'responde ÚNICAMENTE con la frase exacta: "{MENSAJE_SIN_DATOS}"\n'
    "4. Puedes generar reportes en texto plano, resúmenes de stock, cotizaciones de confección usando estructura_costo e insumos, "
    "e informar respuestas de proveedores recibidas por WhatsApp.\n"
    "5. Responde en español, de forma clara, directa y concisa."
)


class AsistenteIAPort(ABC):
    @abstractmethod
    def consultar(self, pregunta: str, contexto: dict) -> dict:
        """Procesa una consulta de negocio con contexto de BD y retorna respuesta uniforme."""
        raise NotImplementedError


class ReglasLocalesIA:
    def responder_por_reglas(self, pregunta: str, contexto: dict) -> str:
        lower = pregunta.lower()
        productos = contexto.get("productos", [])
        proveedores = contexto.get("proveedores", [])
        insumos = contexto.get("insumos", [])
        resumen = contexto.get("resumen", {})
        mensajes_wa = contexto.get("mensajes_whatsapp", [])

        if "stock" in lower or "producto" in lower or "inventario" in lower:
            if not productos:
                return MENSAJE_SIN_DATOS
            bajos = [p for p in productos if p["stock_actual"] <= p["stock_minimo"]]
            lineas = [
                f"- {p['nombre']} ({p['talla']}/{p['color']}): {p['stock_actual']} uds (mín: {p['stock_minimo']}, S/ {p['precio_venta']:.2f})"
                for p in productos
            ]
            aviso = f" | Alertas de stock bajo: {len(bajos)}." if bajos else ""
            return "Stock actual en base de datos:\n" + "\n".join(lineas) + aviso

        if "proveedor" in lower or "whatsapp" in lower or "cotiza" in lower or "material" in lower or "insumo" in lower:
            partes = []
            if insumos:
                partes.append(
                    "Insumos registrados: "
                    + "; ".join(f"{i['nombre']} ({i['unidad']}, stock {i['stock_actual']})" for i in insumos)
                )
            if proveedores:
                partes.append(
                    "Proveedores registrados: "
                    + "; ".join(f"{p['nombre']} ({p['material'] or 'General'} · Tel: {p['telefono']})" for p in proveedores)
                )
            if mensajes_wa:
                entrantes = [m for m in mensajes_wa if m["direccion"] == "ENTRANTE"]
                if entrantes:
                    ultimo = entrantes[0]
                    partes.append(f"Última respuesta por WhatsApp ({ultimo['telefono']}): \"{ultimo['contenido']}\"")
            return "\n".join(partes) if partes else MENSAJE_SIN_DATOS

        if "venta" in lower or "ganancia" in lower or "resumen" in lower or "reporte" in lower:
            return (
                f"Resumen desde PostgreSQL: {resumen.get('total_ventas_count', 0)} ventas registradas "
                f"por S/ {resumen.get('ventas_total', 0):,.2f}, compras totales por "
                f"S/ {resumen.get('compras_total', 0):,.2f} y {resumen.get('stock_bajo_count', 0)} productos con stock bajo."
            )

        return MENSAJE_SIN_DATOS


class ReglasLocalesAdapter(AsistenteIAPort):
    def __init__(self, motor: ReglasLocalesIA | None = None):
        self._motor = motor or ReglasLocalesIA()

    def consultar(self, pregunta: str, contexto: dict) -> dict:
        respuesta = self._motor.responder_por_reglas(pregunta, contexto)
        return {
            "proveedor": "ReglasLocalesAdapter",
            "pregunta": pregunta,
            "respuesta": respuesta,
            "usando_gemini": False,
        }


class GeminiAIAdapter(AsistenteIAPort):
    def __init__(self, api_key: str | None = None, model: str | None = None):
        self._api_key = (api_key or os.getenv("GEMINI_API_KEY", "")).strip()
        self._model = (model or os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")).strip()

    def consultar(self, pregunta: str, contexto: dict) -> dict:
        if not self._api_key:
            res = ReglasLocalesAdapter().consultar(pregunta, contexto)
            res["proveedor"] = "GeminiAIAdapter (modo local sin GEMINI_API_KEY)"
            return res

        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self._model}:generateContent?key={self._api_key}"
        )
        prompt_usuario = (
            "CONTEXTO_POSTGRESQL (única fuente de verdad):\n"
            f"{json.dumps(contexto, ensure_ascii=False, default=str)}\n\n"
            f"PREGUNTA DE LA DUEÑA:\n{pregunta}"
        )
        payload = {
            "system_instruction": {"parts": [{"text": SYSTEM_PROMPT_DNAIDA}]},
            "contents": [{"role": "user", "parts": [{"text": prompt_usuario}]}],
            "generationConfig": {"temperature": 0.1},
        }
        try:
            with httpx.Client(timeout=25.0) as client:
                resp = client.post(url, json=payload)
                data = resp.json()
                if resp.status_code == 200:
                    candidates = data.get("candidates") or []
                    parts = (candidates[0].get("content", {}).get("parts") or []) if candidates else []
                    texto = "".join(p.get("text", "") for p in parts).strip()
                    return {
                        "proveedor": f"GeminiAIAdapter ({self._model})",
                        "pregunta": pregunta,
                        "respuesta": texto or MENSAJE_SIN_DATOS,
                        "usando_gemini": True,
                    }
                error_msg = data.get("error", {}).get("message", resp.text)
                res = ReglasLocalesAdapter().consultar(pregunta, contexto)
                res["proveedor"] = f"GeminiAIAdapter (fallback por error API: {error_msg})"
                return res
        except Exception as exc:
            res = ReglasLocalesAdapter().consultar(pregunta, contexto)
            res["proveedor"] = f"GeminiAIAdapter (fallback por conexión: {exc})"
            return res


def obtener_asistente_ia() -> AsistenteIAPort:
    if os.getenv("GEMINI_API_KEY", "").strip():
        return GeminiAIAdapter()
    return ReglasLocalesAdapter()
