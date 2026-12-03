import { ProductoCatalogo } from '../models/dnaida.models';

/** Patrón Comportamental: Strategy para cálculo de precios según modalidad de venta. */
export interface PricingStrategy {
  readonly modalidad: 'Por unidad' | 'Por mayor' | 'Por docena';
  calcularPrecioUnitario(producto: ProductoCatalogo): number;
}

export class PrecioUnidadStrategy implements PricingStrategy {
  readonly modalidad = 'Por unidad' as const;
  calcularPrecioUnitario(producto: ProductoCatalogo): number {
    return producto.precioUnidad;
  }
}

export class PrecioMayorStrategy implements PricingStrategy {
  readonly modalidad = 'Por mayor' as const;
  calcularPrecioUnitario(producto: ProductoCatalogo): number {
    return producto.precioMayor;
  }
}

export class PrecioDocenaStrategy implements PricingStrategy {
  readonly modalidad = 'Por docena' as const;
  calcularPrecioUnitario(producto: ProductoCatalogo): number {
    return producto.precioDocena;
  }
}

export class CalculadoraPrecioContext {
  constructor(private strategy: PricingStrategy) {}

  setStrategy(strategy: PricingStrategy): void {
    this.strategy = strategy;
  }

  calcularSubtotal(producto: ProductoCatalogo, cantidad: number): number {
    return this.strategy.calcularPrecioUnitario(producto) * cantidad;
  }
}

export function resolverEstrategiaPrecio(cantidad: number): PricingStrategy {
  if (cantidad >= 12) return new PrecioDocenaStrategy();
  if (cantidad >= 3) return new PrecioMayorStrategy();
  return new PrecioUnidadStrategy();
}
