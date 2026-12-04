/** DTOs tipados que reflejan exactamente los esquemas Pydantic del backend FastAPI. */

export interface ProductoApi {
  id_producto: number;
  codigo: string;
  nombre: string;
  precio_venta: number | string;
  talla?: string | null;
  color?: string | null;
  genero?: string | null;
  tipo?: string | null;
  stock_actual?: number | null;
  stock_minimo?: number | null;
}

export interface EstructuraCostoApi {
  codigo: string;
  articulo: string;
  tela: number | string;
  hilo: number | string;
  taller: number | string;
  otros: number | string;
  precio1: number | string;
  precio3: number | string;
  precio2: number | string;
}

export interface ClienteApi {
  id_cliente: number;
  agencia_preferida_id?: number | null;
  nombre: string;
  apellido?: string | null;
  telefono?: string | null;
  dni?: string | null;
  ciudad?: string | null;
  total_pedidos?: number | null;
  ruc?: string | null;
  nombre_negocio?: string | null;
  activo?: boolean;
}

export interface ProveedorApi {
  id_proveedor: number;
  nombre: string;
  apellido?: string | null;
  ruc?: string | null;
  telefono?: string | null;
  material?: string | null;
  activo?: boolean;
}

export interface DetalleVentaApi {
  producto_id: number;
  cantidad_piezas: number;
  sub_total: number | string;
}

export interface VentaApi {
  id_venta: number;
  fecha_venta: string;
  total: number | string;
  metodo_pago?: string | null;
  usuario_id?: number | null;
  caja_realizacion_id?: number | null;
  detalles?: DetalleVentaApi[];
}

export interface EgresoApi {
  id_egreso: number;
  fecha: string;
  concepto: string;
  detalle: string;
  importe: number | string;
  pagado_con?: string | null;
  responsable?: string | null;
}

export interface CajaApi {
  id_caja_realizacion: number;
  monto_inicial?: number | string | null;
  efectivo_esperado?: number | string | null;
  yape_esperado?: number | string | null;
  estado?: string;
}

export interface DenominacionApi {
  id_tipo_dinero: number;
  tipo: string;
  valor: number | string;
}

export interface CambioApi {
  id_cambio_mercaderia: number;
  fecha_cambio?: string;
  diferencia_monto?: number | string;
  tipo_diferencia?: string;
  observacion?: string | null;
  venta_id: number;
  producto_devuelto_id?: number | null;
  producto_nuevo_id?: number | null;
  precio_unit_devuelto?: number | string | null;
  precio_unit_nuevo?: number | string | null;
}

export interface DetalleCompraApi {
  insumos_id: number;
  proveedor_id: number;
  cant_por_insumo: number | string;
  sub_total: number | string;
}

export interface CompraApi {
  id_compra: number;
  total?: number | string;
  fecha_compra?: string;
  cant_recibidas?: number;
  detalles?: DetalleCompraApi[];
}

export interface AgenciaApi {
  id_agencia: number;
  nombre: string;
}

export interface PedidoProvinciaApi {
  venta_id: number;
  agencia_transporte_id: number;
  cliente_id: number;
  estado_envio: string;
}

export interface LoteApi {
  id_lote: string;
  producto_id: number;
  cant_piezas_pedidas?: number;
  estado?: string;
  fecha_recepcion?: string | null;
}
