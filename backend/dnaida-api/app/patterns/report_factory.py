"""Patrón Creacional: Factory Method para generación de reportes."""

from abc import ABC, abstractmethod
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from app.models.models import Venta, Compra, Producto, PedidoProvincia


# --- Producto Abstracto ---
class Reporte(ABC):
    @abstractmethod
    def generar(self, db: Session) -> dict:
        """Genera la estructura de datos del reporte."""
        raise NotImplementedError


# --- Productos Concretos ---
class ReporteResumenGeneral(Reporte):
    def generar(self, db: Session) -> dict:
        ventas_total = db.query(func.coalesce(func.sum(Venta.total), 0)).scalar()
        compras_total = db.query(func.coalesce(func.sum(Compra.total), 0)).scalar()
        total_ventas_count = db.query(Venta).count()
        stock_bajo = db.query(Producto).filter(Producto.stock_actual <= Producto.stock_minimo).count()
        pedidos_en_curso = db.query(PedidoProvincia).filter(PedidoProvincia.estado_envio != "ENTREGADO").count()

        return {
            "tipo": "resumen",
            "ventas_total": float(ventas_total or 0),
            "compras_total": float(compras_total or 0),
            "total_ventas_count": total_ventas_count,
            "stock_bajo_count": stock_bajo,
            "pedidos_provincia_en_curso": pedidos_en_curso,
        }


class ReporteVentas(Reporte):
    def generar(self, db: Session) -> dict:
        ventas = db.query(Venta).order_by(Venta.id_venta.desc()).limit(20).all()
        por_metodo = (
            db.query(Venta.metodo_pago, func.coalesce(func.sum(Venta.total), 0))
            .group_by(Venta.metodo_pago)
            .all()
        )
        return {
            "tipo": "ventas",
            "total_registros": db.query(Venta).count(),
            "totales_por_metodo": {m or "Sin especificar": float(t or 0) for m, t in por_metodo},
            "ultimas_ventas": [
                {
                    "id_venta": v.id_venta,
                    "fecha": v.fecha_venta.isoformat() if v.fecha_venta else None,
                    "metodo_pago": v.metodo_pago,
                    "total": float(v.total or 0),
                }
                for v in ventas
            ],
        }


class ReporteInventario(Reporte):
    def generar(self, db: Session) -> dict:
        productos = db.query(Producto).order_by(Producto.nombre).all()
        bajo_stock = [p for p in productos if (p.stock_actual or 0) <= (p.stock_minimo or 0)]
        valorizacion = sum(float(p.precio_venta or 0) * (p.stock_actual or 0) for p in productos)
        return {
            "tipo": "inventario",
            "total_productos": len(productos),
            "productos_bajo_stock": [
                {
                    "id_producto": p.id_producto,
                    "nombre": p.nombre,
                    "stock_actual": p.stock_actual,
                    "stock_minimo": p.stock_minimo,
                }
                for p in bajo_stock
            ],
            "valorizacion_estimada": round(valorizacion, 2),
        }


# --- Creador Abstracto (Factory Method) ---
class ReporteFactory(ABC):
    @abstractmethod
    def crear_reporte(self) -> Reporte:
        """Factory Method que instancia el reporte concreto."""
        raise NotImplementedError

    def obtener_datos(self, db: Session) -> dict:
        reporte = self.crear_reporte()
        return reporte.generar(db)


# --- Creadores Concretos ---
class ReporteResumenFactory(ReporteFactory):
    def crear_reporte(self) -> Reporte:
        return ReporteResumenGeneral()


class ReporteVentasFactory(ReporteFactory):
    def crear_reporte(self) -> Reporte:
        return ReporteVentas()


class ReporteInventarioFactory(ReporteFactory):
    def crear_reporte(self) -> Reporte:
        return ReporteInventario()


FACTORIES_REPORTE = {
    "resumen": ReporteResumenFactory,
    "ventas": ReporteVentasFactory,
    "inventario": ReporteInventarioFactory,
}


def obtener_factory_reporte(tipo: str) -> ReporteFactory:
    factory_cls = FACTORIES_REPORTE.get(tipo.lower())
    if not factory_cls:
        raise ValueError(f"Tipo de reporte no soportado: {tipo}")
    return factory_cls()
