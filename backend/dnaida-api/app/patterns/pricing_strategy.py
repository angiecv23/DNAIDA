"""Patrón Comportamental: Strategy para cálculo de precios según modalidad de venta."""

from abc import ABC, abstractmethod
from decimal import Decimal
from typing import Optional


# --- Strategy (Interfaz común) ---
class PricingStrategy(ABC):
    nombre_modalidad: str = "UNIDAD"

    @abstractmethod
    def calcular_precio_unitario(
        self,
        precio_unidad: Decimal,
        precio_mayor: Optional[Decimal] = None,
        precio_docena: Optional[Decimal] = None,
    ) -> Decimal:
        """Calcula el precio unitario según la modalidad de venta."""
        raise NotImplementedError


# --- Estrategias Concretas ---
class PrecioUnidadStrategy(PricingStrategy):
    nombre_modalidad = "UNIDAD"

    def calcular_precio_unitario(
        self,
        precio_unidad: Decimal,
        precio_mayor: Optional[Decimal] = None,
        precio_docena: Optional[Decimal] = None,
    ) -> Decimal:
        return Decimal(precio_unidad)


class PrecioMayorStrategy(PricingStrategy):
    nombre_modalidad = "MAYOR"

    def calcular_precio_unitario(
        self,
        precio_unidad: Decimal,
        precio_mayor: Optional[Decimal] = None,
        precio_docena: Optional[Decimal] = None,
    ) -> Decimal:
        if precio_mayor and precio_mayor > 0:
            return Decimal(precio_mayor)
        return (Decimal(precio_unidad) * Decimal("0.88")).quantize(Decimal("0.01"))


class PrecioDocenaStrategy(PricingStrategy):
    nombre_modalidad = "DOCENA"

    def calcular_precio_unitario(
        self,
        precio_unidad: Decimal,
        precio_mayor: Optional[Decimal] = None,
        precio_docena: Optional[Decimal] = None,
    ) -> Decimal:
        if precio_docena and precio_docena > 0:
            return Decimal(precio_docena)
        return (Decimal(precio_unidad) * Decimal("0.78")).quantize(Decimal("0.01"))


# --- Contexto ---
class CalculadoraPrecioContext:
    def __init__(self, strategy: PricingStrategy):
        self._strategy = strategy

    def set_strategy(self, strategy: PricingStrategy) -> None:
        self._strategy = strategy

    def calcular_subtotal(
        self,
        cantidad: int,
        precio_unidad: Decimal,
        precio_mayor: Optional[Decimal] = None,
        precio_docena: Optional[Decimal] = None,
    ) -> tuple[Decimal, Decimal]:
        precio_unit = self._strategy.calcular_precio_unitario(
            precio_unidad=precio_unidad,
            precio_mayor=precio_mayor,
            precio_docena=precio_docena,
        )
        return precio_unit, (precio_unit * cantidad).quantize(Decimal("0.01"))


def resolver_estrategia_venta(modalidad: Optional[str], cantidad: int) -> PricingStrategy:
    mod = (modalidad or "").strip().upper()
    if mod in ("DOCENA", "POR DOCENA") or (not mod and cantidad >= 12):
        return PrecioDocenaStrategy()
    if mod in ("MAYOR", "POR MAYOR", "MAYORISTA") or (not mod and cantidad >= 3):
        return PrecioMayorStrategy()
    return PrecioUnidadStrategy()
