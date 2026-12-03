from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.patterns.report_factory import ReporteResumenFactory, obtener_factory_reporte

router = APIRouter()


@router.get("/resumen")
def resumen_reportes(db: Session = Depends(get_db)):
    return ReporteResumenFactory().obtener_datos(db)


@router.get("/generar/{tipo}")
def generar_reporte(tipo: str, db: Session = Depends(get_db)):
    try:
        factory = obtener_factory_reporte(tipo)
        return factory.obtener_datos(db)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
