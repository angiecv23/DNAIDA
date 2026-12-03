from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from app.core.database import get_db
from app.models.models import Venta, Compra, Producto, PedidoProvincia

router = APIRouter()

@router.get("/resumen")
def resumen_reportes(db: Session = Depends(get_db)):
    ventas_total = db.query(func.coalesce(func.sum(Venta.total), 0)).scalar()
    compras_total = db.query(func.coalesce(func.sum(Compra.total), 0)).scalar()
    total_ventas_count = db.query(Venta).count()
    stock_bajo = db.query(Producto).filter(Producto.stock_actual <= Producto.stock_minimo).count()
    pedidos_en_curso = db.query(PedidoProvincia).filter(PedidoProvincia.estado_envio != "ENTREGADO").count()

    return {
        "ventas_total": float(ventas_total or 0),
        "compras_total": float(compras_total or 0),
        "total_ventas_count": total_ventas_count,
        "stock_bajo_count": stock_bajo,
        "pedidos_provincia_en_curso": pedidos_en_curso
    }
