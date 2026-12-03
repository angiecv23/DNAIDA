import { Injectable, computed, signal } from '@angular/core';
import {
  BoletaVenta,
  CambioRegistro,
  Cliente,
  CompraMaterial,
  CotizacionProveedor,
  DenominacionCaja,
  EgresoCaja,
  EstadoLote,
  EstadoPedidoProvincia,
  EstructuraCosto,
  LoteProduccion,
  MetodoPago,
  MovimientoKardex,
  NivelPrecio,
  PedidoProvincia,
  ProductoCatalogo,
  Proveedor,
  SugerenciaIA,
  TipoEgreso,
  VentaItem
} from '../models/dnaida.models';

@Injectable({ providedIn: 'root' })
export class DnaidaStoreService {
  readonly usuarioActual = signal('Naida');
  readonly cajaAbierta = signal(true);
  readonly montoApertura = signal(50.0);
  readonly cierreAnterior = signal(50.0);
  readonly observacionApertura = signal('');

  readonly productos = signal<ProductoCatalogo[]>([
    {
      codigo: 'BD-001',
      nombre: 'Body de algodón',
      tallas: ['3 meses', '6 meses', '9 meses', '12 meses'],
      colores: ['Rosa', 'Celeste', 'Blanco', 'Beige'],
      tallaPorDefecto: '6 meses',
      colorPorDefecto: 'Rosa',
      stock: 18,
      stockMinimo: 5,
      precioUnidad: 29,
      precioMayor: 25,
      precioDocena: 22
    },
    {
      codigo: 'CJ-002',
      nombre: 'Conjunto osito',
      tallas: ['6 meses', '12 meses', '18 meses'],
      colores: ['Beige', 'Crema', 'Rosa'],
      tallaPorDefecto: '12 meses',
      colorPorDefecto: 'Beige',
      stock: 3,
      stockMinimo: 5,
      precioUnidad: 59,
      precioMayor: 53,
      precioDocena: 48
    },
    {
      codigo: 'PL-003',
      nombre: 'Polo arcoíris',
      tallas: ['Talla 2', 'Talla 4', 'Talla 6'],
      colores: ['Rosa', 'Blanco', 'Lila'],
      tallaPorDefecto: 'Talla 4',
      colorPorDefecto: 'Rosa',
      stock: 2,
      stockMinimo: 5,
      precioUnidad: 22,
      precioMayor: 20,
      precioDocena: 19
    },
    {
      codigo: 'PJ-004',
      nombre: 'Pijama estrellas',
      tallas: ['Talla 2', 'Talla 4', 'Talla 6'],
      colores: ['Celeste', 'Rosa', 'Crema'],
      tallaPorDefecto: 'Talla 2',
      colorPorDefecto: 'Celeste',
      stock: 1,
      stockMinimo: 5,
      precioUnidad: 39,
      precioMayor: 34,
      precioDocena: 30
    },
    {
      codigo: 'BD-014',
      nombre: 'Body premium',
      tallas: ['6 meses', '9 meses', '12 meses'],
      colores: ['Crema', 'Rosa', 'Beige'],
      tallaPorDefecto: '9 meses',
      colorPorDefecto: 'Crema',
      stock: 18,
      stockMinimo: 5,
      precioUnidad: 36,
      precioMayor: 32,
      precioDocena: 28
    }
  ]);

  readonly boletas = signal<BoletaVenta[]>([
    {
      numero: 'B001-00128',
      fecha: '16/11/2026',
      hora: '10:32',
      tipoVenta: 'En el momento',
      nivel: 'Por mayor',
      precioEtiqueta: 'Precio 3 aplicado automáticamente',
      metodoPago: 'Yape',
      estado: 'Emitida',
      total: 128,
      piezas: 4,
      items: [
        {
          codigo: 'BD-001',
          nombre: 'Body de algodón',
          talla: '6 meses',
          color: 'Rosa',
          cantidad: 3,
          precioUnitario: 25,
          subtotal: 75
        },
        {
          codigo: 'CJ-002',
          nombre: 'Conjunto osito',
          talla: '12 meses',
          color: 'Beige',
          cantidad: 1,
          precioUnitario: 53,
          subtotal: 53
        }
      ]
    },
    {
      numero: 'B001-00127',
      fecha: '16/11/2026',
      hora: '10:05',
      tipoVenta: 'En el momento',
      nivel: 'Unidad',
      precioEtiqueta: 'Precio 1 aplicado automáticamente',
      metodoPago: 'Efectivo',
      estado: 'Emitida',
      total: 58,
      piezas: 2,
      items: [
        {
          codigo: 'BD-001',
          nombre: 'Body de algodón',
          talla: '6 meses',
          color: 'Celeste',
          cantidad: 2,
          precioUnitario: 29,
          subtotal: 58
        }
      ]
    },
    {
      numero: 'B001-00126',
      fecha: '16/11/2026',
      hora: '09:48',
      tipoVenta: 'En el momento',
      nivel: 'Por mayor',
      precioEtiqueta: 'Precio 3 aplicado automáticamente',
      metodoPago: 'Efectivo',
      estado: 'Emitida',
      total: 75,
      piezas: 3,
      items: [
        {
          codigo: 'BD-001',
          nombre: 'Body de algodón',
          talla: '9 meses',
          color: 'Blanco',
          cantidad: 3,
          precioUnitario: 25,
          subtotal: 75
        }
      ]
    },
    {
      numero: 'B001-00125',
      fecha: '16/11/2026',
      hora: '09:22',
      tipoVenta: 'En el momento',
      nivel: 'Unidad',
      precioEtiqueta: 'Precio 1 aplicado automáticamente',
      metodoPago: 'Yape',
      estado: 'Emitida',
      total: 72,
      piezas: 2,
      items: [
        {
          codigo: 'BD-014',
          nombre: 'Body premium',
          talla: '9 meses',
          color: 'Crema',
          cantidad: 2,
          precioUnitario: 36,
          subtotal: 72
        }
      ]
    },
    {
      numero: 'B001-00098',
      fecha: '01/11/2026',
      hora: '15:10',
      tipoVenta: 'En el momento',
      nivel: 'Unidad',
      precioEtiqueta: 'Precio 1 aplicado automáticamente',
      metodoPago: 'Efectivo',
      estado: 'Emitida',
      total: 59,
      piezas: 1,
      items: [
        {
          codigo: 'CJ-002',
          nombre: 'Conjunto osito',
          talla: '12 meses',
          color: 'Beige',
          cantidad: 1,
          precioUnitario: 59,
          subtotal: 59
        }
      ]
    }
  ]);

  readonly cambios = signal<CambioRegistro[]>([
    {
      codigo: 'C-00016',
      fecha: '16 de noviembre de 2026 · 11:05',
      boletaOriginal: 'B001-00128',
      prendaDevuelta: {
        codigo: 'BD-001',
        nombre: 'Body de algodón',
        talla: '6 meses',
        color: 'Rosa',
        precioPagado: 25
      },
      prendaEntregada: {
        codigo: 'BD-014',
        nombre: 'Body premium',
        talla: '9 meses',
        color: 'Crema',
        precioVigente: 32
      },
      nivelConservado: 'Por mayor · Precio 3',
      diferencia: 7
    }
  ]);

  readonly kardex = signal<MovimientoKardex[]>([
    { id: 'K-1', productoCodigo: 'BD-001', fecha: '16/11 · 11:05', tipo: 'Cambio', cantidadTexto: '+1', saldo: 18, motivo: 'Devolución · C-00016' },
    { id: 'K-2', productoCodigo: 'BD-001', fecha: '16/11 · 10:32', tipo: 'Salida', cantidadTexto: '−3', saldo: 17, motivo: 'Venta · B001-00128' },
    { id: 'K-3', productoCodigo: 'BD-001', fecha: '15/11 · 16:40', tipo: 'Salida', cantidadTexto: '−9', saldo: 20, motivo: 'Ventas · B001-00119' },
    { id: 'K-4', productoCodigo: 'BD-001', fecha: '14/11 · 14:20', tipo: 'Entrada', cantidadTexto: '+29', saldo: 29, motivo: 'Entrega · Taller Rosita (lote L-031)' },
    { id: 'K-5', productoCodigo: 'BD-001', fecha: '14/11 · 09:00', tipo: 'Saldo inicial', cantidadTexto: '0', saldo: 0, motivo: 'Apertura del mes' },
    { id: 'K-6', productoCodigo: 'CJ-002', fecha: '16/11 · 10:32', tipo: 'Salida', cantidadTexto: '−1', saldo: 3, motivo: 'Venta · B001-00128' },
    { id: 'K-7', productoCodigo: 'PL-003', fecha: '15/11 · 12:10', tipo: 'Salida', cantidadTexto: '−4', saldo: 2, motivo: 'Venta · B001-00112' },
    { id: 'K-8', productoCodigo: 'PJ-004', fecha: '15/11 · 17:00', tipo: 'Salida', cantidadTexto: '−3', saldo: 1, motivo: 'Venta · B001-00121' },
    { id: 'K-9', productoCodigo: 'BD-014', fecha: '16/11 · 09:22', tipo: 'Salida', cantidadTexto: '−2', saldo: 18, motivo: 'Venta · B001-00125' }
  ]);

  readonly denominacionesIniciales = signal<DenominacionCaja[]>([
    { id: 'd20', etiqueta: 'Billete S/ 20', valor: 20, cantidad: 1 },
    { id: 'd10', etiqueta: 'Billete S/ 10', valor: 10, cantidad: 2 },
    { id: 'd5', etiqueta: 'Moneda S/ 5', valor: 5, cantidad: 1 },
    { id: 'd2', etiqueta: 'Moneda S/ 2', valor: 2, cantidad: 2 },
    { id: 'd1', etiqueta: 'Moneda S/ 1', valor: 1, cantidad: 0 },
    { id: 'd050', etiqueta: 'Moneda S/ 0.50', valor: 0.5, cantidad: 2 }
  ]);

  readonly egresos = signal<EgresoCaja[]>([
    {
      id: 'EG-1',
      hora: '09:15',
      concepto: 'Luz',
      detalle: 'Recibo noviembre · Luz del Sur',
      importe: 30,
      pagadoCon: 'Efectivo de caja',
      responsable: 'Naida'
    },
    {
      id: 'EG-2',
      hora: '12:40',
      concepto: 'Taller',
      detalle: 'Pasajes para recoger lote · Taller Rosita',
      importe: 15,
      pagadoCon: 'Efectivo de caja',
      responsable: 'Naida'
    }
  ]);

  readonly clientes = signal<Cliente[]>([
    {
      id: 'CL-1',
      nombre: 'Rosa Quispe',
      telefono: '987 654 321',
      documento: '10452389011',
      negocio: 'Comercial Rosita',
      ciudad: 'Arequipa',
      agenciaPreferida: 'Shalom',
      pedidos: 3,
      comprado: 10860,
      activo: true
    },
    {
      id: 'CL-2',
      nombre: 'Luz Ramos',
      telefono: '986 220 114',
      documento: '44219873',
      negocio: '',
      ciudad: 'Piura',
      agenciaPreferida: 'Olva Courier',
      pedidos: 2,
      comprado: 8800,
      activo: true
    },
    {
      id: 'CL-3',
      nombre: 'Eva Torres',
      telefono: '985 310 778',
      documento: '41827364',
      negocio: 'Novedades Eva',
      ciudad: 'Trujillo',
      agenciaPreferida: 'Shalom',
      pedidos: 2,
      comprado: 6600,
      activo: true
    },
    {
      id: 'CL-4',
      nombre: 'Ana Flores',
      telefono: '984 551 902',
      documento: '45910234',
      negocio: 'Tienda Infantil Ana',
      ciudad: 'Cusco',
      agenciaPreferida: 'Shalom',
      pedidos: 1,
      comprado: 2200,
      activo: true
    },
    {
      id: 'CL-5',
      nombre: 'María León',
      telefono: '983 640 215',
      documento: '43091822',
      negocio: '',
      ciudad: 'Huancayo',
      agenciaPreferida: 'Marvisur',
      pedidos: 1,
      comprado: 2200,
      activo: true
    },
    {
      id: 'CL-6',
      nombre: 'Carmen Díaz',
      telefono: '982 715 330',
      documento: '46102938',
      negocio: 'Bazar Carmen',
      ciudad: 'Chiclayo',
      agenciaPreferida: 'Olva Courier',
      pedidos: 1,
      comprado: 2260,
      activo: true
    }
  ]);

  readonly pedidosProvincia = signal<PedidoProvincia[]>([
    {
      id: 'PV-0024',
      clienteId: 'CL-1',
      clienteNombre: 'Rosa Quispe',
      clienteTelefono: '987 654 321',
      negocio: 'Comercial Rosita',
      destino: 'Arequipa',
      articulo: 'Body de algodón',
      precioPorPieza: 22,
      piezasRosa: 100,
      piezasCeleste: 100,
      piezasTotal: 200,
      taller: 'Taller Rosita',
      responsable: 'Carmen',
      agencia: 'Shalom',
      modalidad: 'Recojo en agencia',
      pasaje: 60,
      formaPago: 'Contra entrega',
      adelanto: 0,
      totalConEnvio: 4460,
      estado: 'Enviado',
      fechaCreacion: '13/11/2026',
      fotoAbordaje: 'abordaje_PV-0024.jpg · 16/11',
      seguimiento: [
        { estado: 'Cotizado', fecha: '13/11 · 09:20', detalle: 'Presupuesto inicial' },
        { estado: 'Autorizado', fecha: '14/11 · 10:15', detalle: 'Aprobado por clienta' },
        { estado: 'Enviado', fecha: '16/11 · 09:40 · Shalom', detalle: 'Despachado en agencia' }
      ]
    },
    {
      id: 'PV-0023',
      clienteId: 'CL-4',
      clienteNombre: 'Ana Flores',
      clienteTelefono: '984 551 902',
      negocio: 'Tienda Infantil Ana',
      destino: 'Cusco',
      articulo: 'Body de algodón',
      precioPorPieza: 22,
      piezasRosa: 50,
      piezasCeleste: 50,
      piezasTotal: 100,
      taller: 'Taller Rosita',
      responsable: 'Carmen',
      agencia: 'Shalom',
      modalidad: 'Recojo en agencia',
      pasaje: 0,
      formaPago: 'Contra entrega',
      adelanto: 0,
      totalConEnvio: 2200,
      estado: 'Autorizado',
      fechaCreacion: '14/11/2026',
      seguimiento: [
        { estado: 'Cotizado', fecha: '14/11 · 11:00', detalle: 'Presupuesto inicial' },
        { estado: 'Autorizado', fecha: '15/11 · 09:30', detalle: 'En confección para despacho' }
      ]
    },
    {
      id: 'PV-0022',
      clienteId: 'CL-2',
      clienteNombre: 'Luz Ramos',
      clienteTelefono: '986 220 114',
      negocio: '',
      destino: 'Piura',
      articulo: 'Body de algodón',
      precioPorPieza: 22,
      piezasRosa: 150,
      piezasCeleste: 150,
      piezasTotal: 300,
      taller: 'Taller Rosita',
      responsable: 'Carmen',
      agencia: 'Olva Courier',
      modalidad: 'Recojo en agencia',
      pasaje: 0,
      formaPago: 'Adelantado',
      adelanto: 6600,
      totalConEnvio: 6600,
      estado: 'Pagado',
      fechaCreacion: '12/11/2026',
      seguimiento: [
        { estado: 'Cotizado', fecha: '12/11 · 10:00', detalle: 'Presupuesto inicial' },
        { estado: 'Pagado', fecha: '12/11 · 14:20', detalle: 'Transferencia confirmada' }
      ]
    },
    {
      id: 'PV-0021',
      clienteId: 'CL-5',
      clienteNombre: 'María León',
      clienteTelefono: '983 640 215',
      negocio: '',
      destino: 'Huancayo',
      articulo: 'Body de algodón',
      precioPorPieza: 22,
      piezasRosa: 50,
      piezasCeleste: 50,
      piezasTotal: 100,
      taller: 'Taller Rosita',
      responsable: 'Carmen',
      agencia: 'Marvisur',
      modalidad: 'Recojo en agencia',
      pasaje: 0,
      formaPago: 'Contra entrega',
      adelanto: 0,
      totalConEnvio: 2200,
      estado: 'Cotizado',
      fechaCreacion: '15/11/2026',
      seguimiento: [
        { estado: 'Cotizado', fecha: '15/11 · 16:00', detalle: 'Esperando confirmación' }
      ]
    },
    {
      id: 'PV-0020',
      clienteId: 'CL-3',
      clienteNombre: 'Eva Torres',
      clienteTelefono: '985 310 778',
      negocio: 'Novedades Eva',
      destino: 'Trujillo',
      articulo: 'Body de algodón',
      precioPorPieza: 22,
      piezasRosa: 100,
      piezasCeleste: 100,
      piezasTotal: 200,
      taller: 'Taller Rosita',
      responsable: 'Carmen',
      agencia: 'Shalom',
      modalidad: 'Recojo en agencia',
      pasaje: 0,
      formaPago: 'Contra entrega',
      adelanto: 0,
      totalConEnvio: 4400,
      estado: 'Entregado',
      fechaCreacion: '10/11/2026',
      seguimiento: [
        { estado: 'Cotizado', fecha: '10/11 · 09:00', detalle: 'Presupuesto inicial' },
        { estado: 'Enviado', fecha: '12/11 · 08:30 · Shalom', detalle: 'Despachado' },
        { estado: 'Entregado', fecha: '14/11 · 15:10', detalle: 'Recibido en agencia' }
      ]
    }
  ]);

  readonly proveedores = signal<Proveedor[]>([
    {
      id: 'PR-1',
      nombre: 'Textiles Sol',
      ruc: '20541239801',
      material: 'Tela jersey',
      precioReferencia: 'S/ 18.00 / m',
      contacto: 'María',
      telefono: '987 111 220',
      activo: true
    },
    {
      id: 'PR-2',
      nombre: 'Telas Gamarra',
      ruc: '20601984312',
      material: 'Algodón',
      precioReferencia: 'S/ 19.50 / m',
      contacto: 'Lucía',
      telefono: '987 222 330',
      activo: true
    },
    {
      id: 'PR-3',
      nombre: 'Tejidos Andinos',
      ruc: '20498761230',
      material: 'Tela jersey',
      precioReferencia: 'S/ 20.00 / m',
      contacto: 'Pedro',
      telefono: '987 444 550',
      activo: true
    },
    {
      id: 'PR-4',
      nombre: 'Hilos Perú',
      ruc: '20512894409',
      material: 'Hilo',
      precioReferencia: 'S/ 5.00 / cono',
      contacto: 'José',
      telefono: '987 333 440',
      activo: true
    }
  ]);

  readonly cotizaciones = signal<CotizacionProveedor[]>([
    { id: 'COT-1', proveedor: 'Textiles Sol', material: 'Tela jersey de algodón', precioUnitario: 18.0, cantidad: 50, unidad: 'm', total: 900, masBarato: true },
    { id: 'COT-2', proveedor: 'Telas Gamarra', material: 'Tela jersey de algodón', precioUnitario: 19.5, cantidad: 50, unidad: 'm', total: 975 },
    { id: 'COT-3', proveedor: 'Tejidos Andinos', material: 'Tela jersey de algodón', precioUnitario: 20.0, cantidad: 50, unidad: 'm', total: 1000 }
  ]);

  readonly compras = signal<CompraMaterial[]>([
    {
      id: 'CM-1',
      fecha: '15/11/2026',
      material: 'Hilo rosa',
      modalidad: 'Por menor',
      color: 'Rosa',
      cantidad: 12,
      unidad: 'conos',
      precioUnitario: 5.0,
      total: 60,
      proveedor: 'Hilos Perú'
    }
  ]);

  readonly costosPrecios = signal<EstructuraCosto[]>([
    { codigo: 'BD-001', articulo: 'Body algodón', tela: 8.0, hilo: 0.5, taller: 5.0, otros: 1.5, precio1: 29.0, precio3: 25.0, precio2: 22.0 },
    { codigo: 'CJ-002', articulo: 'Conjunto osito', tela: 16.0, hilo: 1.0, taller: 10.0, otros: 3.0, precio1: 59.0, precio3: 53.0, precio2: 48.0 },
    { codigo: 'PL-003', articulo: 'Polo arcoíris', tela: 8.0, hilo: 0.4, taller: 4.0, otros: 0.6, precio1: 22.0, precio3: 20.0, precio2: 19.0 },
    { codigo: 'PJ-004', articulo: 'Pijama estrellas', tela: 11.0, hilo: 0.8, taller: 7.0, otros: 1.2, precio1: 39.0, precio3: 34.0, precio2: 30.0 }
  ]);

  readonly lotes = signal<LoteProduccion[]>([
    { codigo: 'L-031', producto: 'Body de algodón rosa', productoCodigo: 'BD-001', piezas: 30, estado: 'Recibido', entregaPrevista: '14/11', taller: 'Taller Rosita', responsable: 'Carmen', observacion: 'Entregado completo en bolsa sellada.' },
    { codigo: 'L-032', producto: 'PV-0024 · Body rosa y celeste', productoCodigo: 'BD-001', piezas: 200, estado: 'Recibido', entregaPrevista: '15/11', taller: 'Taller Rosita', responsable: 'Carmen', observacion: 'Lote asignado a pedido PV-0024.' },
    { codigo: 'L-033', producto: 'Polo arcoíris talla 4', productoCodigo: 'PL-003', piezas: 24, estado: 'En confección', entregaPrevista: '20/11', taller: 'Taller Rosita', responsable: 'Carmen', observacion: 'Costura y remalle en proceso.' },
    { codigo: 'L-034', producto: 'Conjunto osito 12 meses', productoCodigo: 'CJ-002', piezas: 12, estado: 'Corte', entregaPrevista: '23/11', taller: 'Taller Rosita', responsable: 'Carmen', observacion: 'Molde verificado.' }
  ]);

  readonly sugerenciasIA = signal<SugerenciaIA[]>([
    { id: 'IA-1', productoCodigo: 'PL-003', titulo: 'Polo arcoíris · Rosa · Talla 4', stockActual: 2, sugerenciaPiezas: 24, materialEstimado: 'Tela e hilo estimados', costoEstimado: 180 },
    { id: 'IA-2', productoCodigo: 'PJ-004', titulo: 'Pijama estrellas · Celeste · Talla 2', stockActual: 1, sugerenciaPiezas: 24, materialEstimado: 'Tela e hilo estimados', costoEstimado: 310 },
    { id: 'IA-3', productoCodigo: 'CJ-002', titulo: 'Conjunto osito · Beige · 12 meses', stockActual: 3, sugerenciaPiezas: 12, materialEstimado: 'Tela e hilo estimados', costoEstimado: 210 }
  ]);

  // Computeds útiles para Dashboard, Caja y Reportes
  readonly productosBajoStock = computed(() =>
    this.productos().filter(p => p.stock <= p.stockMinimo)
  );

  readonly ventasHoyTotal = computed(() =>
    this.boletas()
      .filter(b => b.fecha === '16/11/2026')
      .reduce((acc, b) => acc + b.total, 0) + 198 // base muestra del día (12 ventas = S/ 531.00)
  );

  readonly egresosHoyTotal = computed(() =>
    this.egresos().reduce((acc, e) => acc + e.importe, 0)
  );

  readonly pedidosEnCurso = computed(() =>
    this.pedidosProvincia().filter(p => p.estado !== 'Entregado' && p.estado !== 'Depositado')
  );

  nivelPorCantidad(piezas: number): { nivel: NivelPrecio; etiqueta: string } {
    if (piezas >= 12) return { nivel: 'Docena', etiqueta: 'DOCENA · PRECIO 2' };
    if (piezas >= 3) return { nivel: 'Por mayor', etiqueta: 'POR MAYOR · PRECIO 3' };
    return { nivel: 'Unidad', etiqueta: 'UNIDAD · PRECIO 1' };
  }

  precioPorNivel(prod: ProductoCatalogo, nivel: NivelPrecio): number {
    if (nivel === 'Docena') return prod.precioDocena;
    if (nivel === 'Por mayor') return prod.precioMayor;
    return prod.precioUnidad;
  }

  emitirBoleta(items: VentaItem[], metodoPago: MetodoPago): BoletaVenta {
    const piezas = items.reduce((sum, i) => sum + i.cantidad, 0);
    const total = items.reduce((sum, i) => sum + i.subtotal, 0);
    const { nivel } = this.nivelPorCantidad(piezas);
    const numero = `B001-00${129 + this.boletas().length}`;
    const ahora = new Date();
    const hora = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    const precioN = nivel === 'Docena' ? 'Precio 2' : nivel === 'Por mayor' ? 'Precio 3' : 'Precio 1';

    const nueva: BoletaVenta = {
      numero,
      fecha: '16/11/2026',
      hora,
      tipoVenta: 'En el momento',
      nivel,
      precioEtiqueta: `${precioN} aplicado automáticamente`,
      metodoPago,
      estado: 'Emitida',
      total,
      piezas,
      items
    };

    this.boletas.update(list => [nueva, ...list]);
    this.descontarStockPorVenta(items, numero);
    return nueva;
  }

  private descontarStockPorVenta(items: VentaItem[], boletaNum: string): void {
    this.productos.update(prods =>
      prods.map(p => {
        const usado = items.filter(i => i.codigo === p.codigo).reduce((s, i) => s + i.cantidad, 0);
        if (!usado) return p;
        const nuevoSaldo = Math.max(0, p.stock - usado);
        this.kardex.update(k => [
          {
            id: `K-${Date.now()}-${p.codigo}`,
            productoCodigo: p.codigo,
            fecha: '16/11 · Hoy',
            tipo: 'Salida',
            cantidadTexto: `−${usado}`,
            saldo: nuevoSaldo,
            motivo: `Venta · ${boletaNum}`
          },
          ...k
        ]);
        return { ...p, stock: nuevoSaldo };
      })
    );
  }

  registrarCambio(cambio: Omit<CambioRegistro, 'codigo' | 'fecha'>): CambioRegistro {
    const codigo = `C-000${17 + this.cambios().length}`;
    const registro: CambioRegistro = {
      ...cambio,
      codigo,
      fecha: '16 de noviembre de 2026 · Hoy'
    };
    this.cambios.update(list => [registro, ...list]);
    return registro;
  }

  registrarEgreso(egreso: Omit<EgresoCaja, 'id' | 'hora'>): void {
    const ahora = new Date();
    const hora = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    this.egresos.update(list => [
      { ...egreso, id: `EG-${Date.now()}`, hora },
      ...list
    ]);
  }

  guardarCliente(cliente: Omit<Cliente, 'id' | 'pedidos' | 'comprado' | 'activo'>, editId?: string): void {
    if (editId) {
      this.clientes.update(list =>
        list.map(c => (c.id === editId ? { ...c, ...cliente } : c))
      );
      return;
    }
    this.clientes.update(list => [
      { ...cliente, id: `CL-${Date.now()}`, pedidos: 0, comprado: 0, activo: true },
      ...list
    ]);
  }

  toggleClienteActivo(id: string): void {
    this.clientes.update(list =>
      list.map(c => (c.id === id ? { ...c, activo: !c.activo } : c))
    );
  }

  guardarProveedor(prov: Omit<Proveedor, 'id' | 'activo'>, editId?: string): void {
    if (editId) {
      this.proveedores.update(list =>
        list.map(p => (p.id === editId ? { ...p, ...prov } : p))
      );
      return;
    }
    this.proveedores.update(list => [
      { ...prov, id: `PR-${Date.now()}`, activo: true },
      ...list
    ]);
  }

  toggleProveedorActivo(id: string): void {
    this.proveedores.update(list =>
      list.map(p => (p.id === id ? { ...p, activo: !p.activo } : p))
    );
  }

  registrarCompra(compra: Omit<CompraMaterial, 'id' | 'fecha'>): void {
    this.compras.update(list => [
      { ...compra, id: `CM-${Date.now()}`, fecha: '16/11/2026' },
      ...list
    ]);
  }

  guardarPedidoProvincia(pedido: Omit<PedidoProvincia, 'id' | 'fechaCreacion' | 'seguimiento'>, editId?: string): PedidoProvincia {
    if (editId) {
      let actualizado!: PedidoProvincia;
      this.pedidosProvincia.update(list =>
        list.map(p => {
          if (p.id !== editId) return p;
          actualizado = { ...p, ...pedido };
          return actualizado;
        })
      );
      return actualizado;
    }
    const id = `PV-00${25 + this.pedidosProvincia().length}`;
    const nuevo: PedidoProvincia = {
      ...pedido,
      id,
      fechaCreacion: '16/11/2026',
      seguimiento: [
        { estado: pedido.estado, fecha: '16/11 · Hoy', detalle: 'Pedido registrado' }
      ]
    };
    this.pedidosProvincia.update(list => [nuevo, ...list]);
    return nuevo;
  }

  actualizarEstadoPedido(id: string, estado: EstadoPedidoProvincia, fecha: string, observacion: string): void {
    this.pedidosProvincia.update(list =>
      list.map(p =>
        p.id === id
          ? {
              ...p,
              estado,
              seguimiento: [...p.seguimiento, { estado, fecha, detalle: observacion || 'Estado actualizado' }]
            }
          : p
      )
    );
  }

  eliminarPedidoProvincia(id: string): void {
    this.pedidosProvincia.update(list => list.filter(p => p.id !== id));
  }

  actualizarProducto(codigo: string, cambios: Partial<ProductoCatalogo>): void {
    this.productos.update(list =>
      list.map(p => (p.codigo === codigo ? { ...p, ...cambios } : p))
    );
  }

  actualizarEstructuraCosto(codigo: string, datos: Partial<EstructuraCosto>): void {
    this.costosPrecios.update(list =>
      list.map(c => (c.codigo === codigo ? { ...c, ...datos } : c))
    );
  }

  crearLote(lote: Omit<LoteProduccion, 'codigo'>): LoteProduccion {
    const codigo = `L-0${35 + this.lotes().length}`;
    const nuevo = { ...lote, codigo };
    this.lotes.update(list => [nuevo, ...list]);
    return nuevo;
  }

  actualizarEstadoLote(codigo: string, estado: EstadoLote): void {
    this.lotes.update(list =>
      list.map(l => (l.codigo === codigo ? { ...l, estado } : l))
    );
  }

  recibirLote(codigo: string, cantidadBuena: number, fecha: string): void {
    const lote = this.lotes().find(l => l.codigo === codigo);
    if (!lote) return;
    this.actualizarEstadoLote(codigo, 'Recibido');
    if (cantidadBuena > 0) {
      this.productos.update(prods =>
        prods.map(p => {
          if (p.codigo !== lote.productoCodigo) return p;
          const nuevoSaldo = p.stock + cantidadBuena;
          this.kardex.update(k => [
            {
              id: `K-${Date.now()}`,
              productoCodigo: p.codigo,
              fecha,
              tipo: 'Entrada',
              cantidadTexto: `+${cantidadBuena}`,
              saldo: nuevoSaldo,
              motivo: `Entrega · ${lote.taller} (lote ${lote.codigo})`
            },
            ...k
          ]);
          return { ...p, stock: nuevoSaldo };
        })
      );
    }
  }
}
