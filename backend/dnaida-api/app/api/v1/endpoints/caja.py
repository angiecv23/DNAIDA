from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from typing import List
from app.core.database import get_db
from app.models.models import CajaRealizacion, DetalleCaja, TipoDinero
from app.schemas.caja import CajaAperturaCreate, CajaCierreUpdate, CajaResponse

router = APIRouter()

# 1. Listar historial de cajas
@router.get("/", response_model=List[CajaResponse])
def listar_cajas(db: Session = Depends(get_db)):
    return db.query(CajaRealizacion).order_by(CajaRealizacion.id_caja_realizacion.desc()).all()

# 2. Consultar la caja abierta actualmente
@router.get("/abierta", response_model=CajaResponse)
def obtener_caja_abierta(db: Session = Depends(get_db)):
    caja = db.query(CajaRealizacion).filter(CajaRealizacion.estado == "ABIERTA").first()
    if not caja:
        raise HTTPException(status_code=404, detail="No hay ninguna caja abierta en este momento")
    return caja

# 3. Abrir una nueva caja (valida que no exista otra abierta)
@router.post("/abrir", response_model=CajaResponse, status_code=201)
def abrir_caja(datos: CajaAperturaCreate, db: Session = Depends(get_db)):
    caja_existente = db.query(CajaRealizacion).filter(CajaRealizacion.estado == "ABIERTA").first()
    if caja_existente:
        raise HTTPException(
            status_code=400,
            detail=f"Ya existe una caja abierta (ID {caja_existente.id_caja_realizacion}). Ciérrela antes de abrir otra."
        )

    nueva_caja = CajaRealizacion(
        usuario_id=datos.usuario_id,
        monto_inicial=datos.monto_inicial,
        efectivo_esperado=datos.monto_inicial,  # El efectivo esperado arranca con la base inicial
        yape_esperado=0,
        estado="ABIERTA"
    )
    db.add(nueva_caja)
    db.commit()
    db.refresh(nueva_caja)
    return nueva_caja

# 4. Cerrar caja y calcular arqueo (diferencias de Efectivo y Yape)
@router.put("/{id_caja}/cerrar", response_model=CajaResponse)
def cerrar_caja(id_caja: int, cierre: CajaCierreUpdate, db: Session = Depends(get_db)):
    caja = db.query(CajaRealizacion).filter(CajaRealizacion.id_caja_realizacion == id_caja).first()
    if not caja:
        raise HTTPException(status_code=404, detail="Caja no encontrada")
    
    if caja.estado == "CERRADA":
        raise HTTPException(status_code=400, detail="Esta caja ya se encuentra cerrada")

    # Guardar conteo físico
    caja.efectivo_contado = cierre.efectivo_contado
    caja.yape_contado = cierre.yape_contado

    # Calcular diferencias (Contado - Esperado: negativo = faltante, positivo = sobrante)
    caja.diferencia_efectivo = cierre.efectivo_contado - caja.efectivo_esperado
    caja.diferencia_yape = cierre.yape_contado - caja.yape_esperado
    caja.diferencia_total = caja.diferencia_efectivo + caja.diferencia_yape
    caja.motivo_diferencia = cierre.motivo_diferencia

    # Calcular monto final real y cambiar estado
    caja.monto_final = cierre.efectivo_contado + cierre.yape_contado
    caja.estado = "CERRADA"
    caja.fecha_cierre = func.now()

    # Registrar desglose de billetes/monedas si se envió
    if cierre.detalles_denominacion:
        for det in cierre.detalles_denominacion:
            tipo = db.query(TipoDinero).filter(TipoDinero.id_tipo_dinero == det.tipo_dinero_id).first()
            if tipo:
                nuevo_det = DetalleCaja(
                    caja_realizacion_id=caja.id_caja_realizacion,
                    tipo_dinero_id=tipo.id_tipo_dinero,
                    cantidad=det.cantidad,
                    subtotal=tipo.valor * det.cantidad
                )
                db.add(nuevo_det)

    db.commit()
    db.refresh(caja)
    return caja


from pydantic import BaseModel
from decimal import Decimal
from datetime import datetime
from typing import Optional
from app.models.models import EgresoCaja

class EgresoCreate(BaseModel):
    caja_realizacion_id: Optional[int] = None
    usuario_id: Optional[int] = 1
    concepto: str
    detalle: str
    importe: Decimal
    pagado_con: str = "Efectivo de caja"
    responsable: str = "Naida"

class EgresoResponse(EgresoCreate):
    id_egreso: int
    fecha: datetime

    class Config:
        from_attributes = True

@router.get("/denominaciones")
def listar_denominaciones(db: Session = Depends(get_db)):
    return db.query(TipoDinero).order_by(TipoDinero.valor.desc()).all()

@router.get("/egresos", response_model=List[EgresoResponse])
def listar_egresos(db: Session = Depends(get_db)):
    return db.query(EgresoCaja).order_by(EgresoCaja.id_egreso.desc()).all()

@router.post("/egresos", response_model=EgresoResponse, status_code=201)
def registrar_egreso(datos: EgresoCreate, db: Session = Depends(get_db)):
    caja = db.query(CajaRealizacion).filter(CajaRealizacion.estado == "ABIERTA").first()
    caja_id = datos.caja_realizacion_id or (caja.id_caja_realizacion if caja else None)

    if caja and "efectivo" in datos.pagado_con.lower():
        caja.efectivo_esperado = (caja.efectivo_esperado or 0) - datos.importe

    nuevo = EgresoCaja(
        caja_realizacion_id=caja_id,
        usuario_id=datos.usuario_id,
        concepto=datos.concepto,
        detalle=datos.detalle,
        importe=datos.importe,
        pagado_con=datos.pagado_con,
        responsable=datos.responsable
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo
