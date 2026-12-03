export type NivelPrecio = 'Unidad' | 'Por mayor' | 'Docena';
export type MetodoPago = 'Efectivo' | 'Yape';
export type TipoEgreso = 'Luz' | 'Agua' | 'Gas' | 'Taller' | 'Otro';
export type EstadoPedidoProvincia =
  | 'Cotizado'
  | 'Autorizado'
  | 'Pagado'
  | 'Enviado'
  | 'Entregado'
  | 'Depositado';
export type EstadoLote = 'Corte' | 'En confección' | 'Acabado' | 'Recibido';

export interface ProductoCatalogo {
  codigo: string;
  nombre: string;
  tallas: string[];
  colores: string[];
  tallaPorDefecto: string;
  colorPorDefecto: string;
  stock: number;
  stockMinimo: number;
  precioUnidad: number; // Precio 1 (1 a 2 piezas)
  precioMayor: number;  // Precio 3 (3 a 11 piezas)
  precioDocena: number; // Precio 2 (12+ piezas)
}

export interface VentaItem {
  codigo: string;
  nombre: string;
  talla: string;
  color: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface BoletaVenta {
  numero: string;
  fecha: string;
  hora: string;
  tipoVenta: string;
  nivel: NivelPrecio;
  precioEtiqueta: string;
  metodoPago: MetodoPago;
  estado: 'Emitida' | 'Con cambio';
  total: number;
  piezas: number;
  items: VentaItem[];
}

export interface CambioRegistro {
  codigo: string;
  fecha: string;
  boletaOriginal: string;
  prendaDevuelta: {
    codigo: string;
    nombre: string;
    talla: string;
    color: string;
    precioPagado: number;
  };
  prendaEntregada: {
    codigo: string;
    nombre: string;
    talla: string;
    color: string;
    precioVigente: number;
  };
  nivelConservado: string;
  diferencia: number;
}

export interface MovimientoKardex {
  id: string;
  productoCodigo: string;
  fecha: string;
  tipo: 'Entrada' | 'Salida' | 'Cambio' | 'Saldo inicial';
  cantidadTexto: string;
  saldo: number;
  motivo: string;
}

export interface DenominacionCaja {
  id: string;
  etiqueta: string;
  valor: number;
  cantidad: number;
}

export interface EgresoCaja {
  id: string;
  hora: string;
  concepto: TipoEgreso;
  detalle: string;
  importe: number;
  pagadoCon: string;
  responsable: string;
  comprobante?: string;
}

export interface SeguimientoPedido {
  estado: EstadoPedidoProvincia;
  fecha: string;
  detalle: string;
}

export interface PedidoProvincia {
  id: string;
  clienteId: string;
  clienteNombre: string;
  clienteTelefono: string;
  negocio: string;
  destino: string;
  articulo: string;
  precioPorPieza: number;
  piezasRosa: number;
  piezasCeleste: number;
  piezasTotal: number;
  taller: string;
  responsable: string;
  agencia: string;
  modalidad: string;
  pasaje: number;
  formaPago: 'Contra entrega' | 'Adelantado';
  adelanto: number;
  totalConEnvio: number;
  estado: EstadoPedidoProvincia;
  fechaCreacion: string;
  fotoAbordaje?: string;
  fotoTicket?: string;
  seguimiento: SeguimientoPedido[];
}

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  documento: string;
  negocio: string;
  ciudad: string;
  agenciaPreferida: string;
  pedidos: number;
  comprado: number;
  activo: boolean;
}

export interface Proveedor {
  id: string;
  nombre: string;
  ruc: string;
  material: string;
  precioReferencia: string;
  contacto: string;
  telefono: string;
  activo: boolean;
}

export interface CotizacionProveedor {
  id: string;
  proveedor: string;
  material: string;
  precioUnitario: number;
  cantidad: number;
  unidad: string;
  total: number;
  masBarato?: boolean;
}

export interface CompraMaterial {
  id: string;
  fecha: string;
  material: string;
  modalidad: 'Por mayor' | 'Por menor';
  color: string;
  cantidad: number;
  unidad: string;
  precioUnitario: number;
  total: number;
  proveedor: string;
}

export interface EstructuraCosto {
  codigo: string;
  articulo: string;
  tela: number;
  hilo: number;
  taller: number;
  otros: number;
  precio1: number;
  precio3: number;
  precio2: number;
}

export interface LoteProduccion {
  codigo: string;
  producto: string;
  productoCodigo: string;
  piezas: number;
  estado: EstadoLote;
  entregaPrevista: string;
  taller: string;
  responsable: string;
  observacion?: string;
}

export interface SugerenciaIA {
  id: string;
  productoCodigo: string;
  titulo: string;
  stockActual: number;
  sugerenciaPiezas: number;
  materialEstimado: string;
  costoEstimado: number;
}
