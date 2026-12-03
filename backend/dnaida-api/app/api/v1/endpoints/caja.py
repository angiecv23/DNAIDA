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
