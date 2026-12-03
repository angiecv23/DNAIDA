import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, of } from 'rxjs';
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
  private http = inject(HttpClient);
  readonly apiUrl = 'http://localhost:8000/api/v1';

  readonly backendConectado = signal(false);
  readonly cajaIdActual = signal<number>(1);
  readonly productoIdMap = signal<Record<string, number>>({});
  readonly clienteIdMap = signal<Record<string, number>>({});
  readonly proveedorIdMap = signal<Record<string, number>>({});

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
        { codigo: 'BD-001', nombre: 'Body de algodón', talla: '6 meses', color: 'Rosa', cantidad: 3, precioUnitario: 25, subtotal: 75 },
        { codigo: 'CJ-002', nombre: 'Conjunto osito', talla: '12 meses', color: 'Beige', cantidad: 1, precioUnitario: 53, subtotal: 53 }
      ]
    }
  ]);

  readonly cambios = signal<CambioRegistro[]>([
    {
      codigo: 'C-00016',
      fecha: '16 de noviembre de 2026 · 11:05',
      boletaOriginal: 'B001-00128',
      prendaDevuelta: { codigo: 'BD-001', nombre: 'Body de algodón', talla: '6 meses', color: 'Rosa', precioPagado: 25 },
      prendaEntregada: { codigo: 'BD-014', nombre: 'Body premium', talla: '9 meses', color: 'Crema', precioVigente: 32 },
      nivelConservado: 'Por mayor · Precio 3',
      diferencia: 7
    }
  ]);

  readonly kardex = signal<MovimientoKardex[]>([
    { id: 'K-1', productoCodigo: 'BD-001', fecha: '16/11 · 11:05', tipo: 'Cambio', cantidadTexto: '+1', saldo: 18, motivo: 'Devolución · C-00016' },
    { id: 'K-2', productoCodigo: 'BD-001', fecha: '16/11 · 10:32', tipo: 'Salida', cantidadTexto: '−3', saldo: 17, motivo: 'Venta · B001-00128' }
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
    { id: 'EG-1', hora: '09:15', concepto: 'Luz', detalle: 'Recibo noviembre · Luz del Sur', importe: 30, pagadoCon: 'Efectivo de caja', responsable: 'Naida' },
    { id: 'EG-2', hora: '12:40', concepto: 'Taller', detalle: 'Pasajes para recoger lote · Taller Rosita', importe: 15, pagadoCon: 'Efectivo de caja', responsable: 'Naida' }
  ]);

  readonly clientes = signal<Cliente[]>([
    { id: 'CL-1', nombre: 'Rosa Quispe', telefono: '987 654 321', documento: '10452389011', negocio: 'Comercial Rosita', ciudad: 'Arequipa', agenciaPreferida: 'Shalom', pedidos: 3, comprado: 10860, activo: true },
    { id: 'CL-2', nombre: 'Luz Ramos', telefono: '986 220 114', documento: '44219873', negocio: '', ciudad: 'Piura', agenciaPreferida: 'Olva Courier', pedidos: 2, comprado: 8800, activo: true },
    { id: 'CL-3', nombre: 'Eva Torres', telefono: '985 310 778', documento: '41827364', negocio: 'Novedades Eva', ciudad: 'Trujillo', agenciaPreferida: 'Shalom', pedidos: 2, comprado: 6600, activo: true }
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
        { estado: 'Enviado', fecha: '16/11 · 09:40 · Shalom', detalle: 'Despachado en agencia' }
      ]
    }
  ]);

  readonly proveedores = signal<Proveedor[]>([
    { id: 'PR-1', nombre: 'Textiles Sol', ruc: '20541239801', material: 'Tela jersey', precioReferencia: 'S/ 18.00 / m', contacto: 'María', telefono: '987 111 220', activo: true },
    { id: 'PR-2', nombre: 'Telas Gamarra', ruc: '20601984312', material: 'Algodón', precioReferencia: 'S/ 19.50 / m', contacto: 'Lucía', telefono: '987 222 330', activo: true },
    { id: 'PR-3', nombre: 'Tejidos Andinos', ruc: '20498761230', material: 'Tela jersey', precioReferencia: 'S/ 20.00 / m', contacto: 'Pedro', telefono: '987 444 550', activo: true },
    { id: 'PR-4', nombre: 'Hilos Perú', ruc: '20512894409', material: 'Hilo', precioReferencia: 'S/ 5.00 / cono', contacto: 'José', telefono: '987 333 440', activo: true }
  ]);

  readonly cotizaciones = signal<CotizacionProveedor[]>([
    { id: 'COT-1', proveedor: 'Textiles Sol', material: 'Tela jersey de algodón', precioUnitario: 18.0, cantidad: 50, unidad: 'm', total: 900, masBarato: true },
    { id: 'COT-2', proveedor: 'Telas Gamarra', material: 'Tela jersey de algodón', precioUnitario: 19.5, cantidad: 50, unidad: 'm', total: 975 },
    { id: 'COT-3', proveedor: 'Tejidos Andinos', material: 'Tela jersey de algodón', precioUnitario: 20.0, cantidad: 50, unidad: 'm', total: 1000 }
  ]);

  readonly compras = signal<CompraMaterial[]>([
    { id: 'CM-1', fecha: '15/11/2026', material: 'Hilo rosa', modalidad: 'Por menor', color: 'Rosa', cantidad: 12, unidad: 'conos', precioUnitario: 5.0, total: 60, proveedor: 'Hilos Perú' }
  ]);

  readonly costosPrecios = signal<EstructuraCosto[]>([
    { codigo: 'BD-001', articulo: 'Body algodón', tela: 8.0, hilo: 0.5, taller: 5.0, otros: 1.5, precio1: 29.0, precio3: 25.0, precio2: 22.0 },
    { codigo: 'CJ-002', articulo: 'Conjunto osito', tela: 16.0, hilo: 1.0, taller: 10.0, otros: 3.0, precio1: 59.0, precio3: 53.0, precio2: 48.0 },
    { codigo: 'PL-003', articulo: 'Polo arcoíris', tela: 8.0, hilo: 0.4, taller: 4.0, otros: 0.6, precio1: 22.0, precio3: 20.0, precio2: 19.0 },
    { codigo: 'PJ-004', articulo: 'Pijama estrellas', tela: 11.0, hilo: 0.8, taller: 7.0, otros: 1.2, precio1: 39.0, precio3: 34.0, precio2: 30.0 }
  ]);

  readonly lotes = signal<LoteProduccion[]>([
    { codigo: 'L-031', producto: 'Body de algodón rosa', productoCodigo: 'BD-001', piezas: 30, estado: 'Recibido', entregaPrevista: '14/11', taller: 'Taller Rosita', responsable: 'Carmen' },
    { codigo: 'L-032', producto: 'PV-0024 · Body rosa y celeste', productoCodigo: 'BD-001', piezas: 200, estado: 'Recibido', entregaPrevista: '15/11', taller: 'Taller Rosita', responsable: 'Carmen' },
    { codigo: 'L-033', producto: 'Polo arcoíris talla 4', productoCodigo: 'PL-003', piezas: 24, estado: 'En confección', entregaPrevista: '20/11', taller: 'Taller Rosita', responsable: 'Carmen' },
    { codigo: 'L-034', producto: 'Conjunto osito 12 meses', productoCodigo: 'CJ-002', piezas: 12, estado: 'Corte', entregaPrevista: '23/11', taller: 'Taller Rosita', responsable: 'Carmen' }
  ]);

  readonly sugerenciasIA = signal<SugerenciaIA[]>([
    { id: 'IA-1', productoCodigo: 'PL-003', titulo: 'Polo arcoíris · Rosa · Talla 4', stockActual: 2, sugerenciaPiezas: 24, materialEstimado: 'Tela e hilo estimados', costoEstimado: 180 },
    { id: 'IA-2', productoCodigo: 'PJ-004', titulo: 'Pijama estrellas · Celeste · Talla 2', stockActual: 1, sugerenciaPiezas: 24, materialEstimado: 'Tela e hilo estimados', costoEstimado: 310 },
    { id: 'IA-3', productoCodigo: 'CJ-002', titulo: 'Conjunto osito · Beige · 12 meses', stockActual: 3, sugerenciaPiezas: 12, materialEstimado: 'Tela e hilo estimados', costoEstimado: 210 }
  ]);

  constructor() {
    this.cargarDesdeApi();
  }

  cargarDesdeApi(): void {
    forkJoin({
      productos: this.http.get<any[]>(`${this.apiUrl}/productos/`).pipe(catchError(() => of(null))),
      costos: this.http.get<any[]>(`${this.apiUrl}/costos/`).pipe(catchError(() => of(null))),
      clientes: this.http.get<any[]>(`${this.apiUrl}/clientes/`).pipe(catchError(() => of(null))),
      proveedores: this.http.get<any[]>(`${this.apiUrl}/proveedores/`).pipe(catchError(() => of(null))),
      ventas: this.http.get<any[]>(`${this.apiUrl}/ventas/`).pipe(catchError(() => of(null))),
      egresos: this.http.get<any[]>(`${this.apiUrl}/caja/egresos`).pipe(catchError(() => of(null))),
      cajaAbierta: this.http.get<any>(`${this.apiUrl}/caja/abierta`).pipe(catchError(() => of(null))),
      lotes: this.http.get<any[]>(`${this.apiUrl}/produccion/lotes`).pipe(catchError(() => of(null)))
    }).subscribe(res => {
      if (res.productos) {
        this.backendConectado.set(true);
        const prodMap: Record<string, number> = {};
        const costosMap = new Map((res.costos ?? []).map(c => [c.codigo, c]));
        this.productos.set(
          res.productos.map(p => {
            prodMap[p.codigo] = p.id_producto;
            const c = costosMap.get(p.codigo);
            return {
              codigo: p.codigo,
              nombre: p.nombre,
              tallas: ['3 meses', '6 meses', '9 meses', '12 meses', 'Talla 2', 'Talla 4'],
              colores: ['Rosa', 'Celeste', 'Beige', 'Crema', 'Blanco'],
              tallaPorDefecto: p.talla || '6 meses',
              colorPorDefecto: p.color || 'Rosa',
              stock: p.stock_actual ?? 0,
              stockMinimo: p.stock_minimo ?? 5,
              precioUnidad: Number(c?.precio1 ?? p.precio_venta ?? 0),
              precioMayor: Number(c?.precio3 ?? p.precio_venta ?? 0),
              precioDocena: Number(c?.precio2 ?? p.precio_venta ?? 0)
            };
          })
        );
        this.productoIdMap.set(prodMap);
      }

      if (res.costos?.length) {
        this.costosPrecios.set(
          res.costos.map(c => ({
            codigo: c.codigo,
            articulo: c.articulo,
            tela: Number(c.tela),
            hilo: Number(c.hilo),
            taller: Number(c.taller),
            otros: Number(c.otros),
            precio1: Number(c.precio1),
            precio3: Number(c.precio3),
            precio2: Number(c.precio2)
          }))
        );
      }

      if (res.clientes) {
        const cliMap: Record<string, number> = {};
        this.clientes.set(
          res.clientes.map(c => {
            const idStr = `CL-${c.id_cliente}`;
            cliMap[idStr] = c.id_cliente;
            return {
              id: idStr,
              nombre: `${c.nombre}${c.apellido ? ' ' + c.apellido : ''}`.trim(),
              telefono: c.telefono || '',
              documento: c.ruc || c.dni || '',
              negocio: c.nombre_negocio || '',
              ciudad: c.ciudad || '',
              agenciaPreferida: 'Shalom',
              pedidos: c.total_pedidos || 0,
              comprado: 0,
              activo: true
            };
          })
        );
        this.clienteIdMap.set(cliMap);
      }

      if (res.proveedores) {
        const provMap: Record<string, number> = {};
        this.proveedores.set(
          res.proveedores.map(p => {
            const idStr = `PR-${p.id_proveedor}`;
            provMap[p.nombre] = p.id_proveedor;
            const [mat, precio] = (p.material || '').split('·').map((s: string) => s.trim());
            return {
              id: idStr,
              nombre: p.nombre,
              ruc: p.ruc || '',
              material: mat || p.material || '',
              precioReferencia: precio || 'Por cotizar',
              contacto: p.apellido || 'Contacto',
              telefono: p.telefono || '',
              activo: true
            };
          })
        );
        this.proveedorIdMap.set(provMap);
      }

      if (res.cajaAbierta) {
        this.cajaAbierta.set(true);
        this.cajaIdActual.set(res.cajaAbierta.id_caja_realizacion);
        this.montoApertura.set(Number(res.cajaAbierta.monto_inicial ?? 50));
      }

      if (res.egresos) {
        this.egresos.set(
          res.egresos.map(e => ({
            id: `EG-${e.id_egreso}`,
            hora: new Date(e.fecha).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
            concepto: (e.concepto as TipoEgreso) || 'Otro',
            detalle: e.detalle,
            importe: Number(e.importe),
            pagadoCon: e.pagado_con || 'Efectivo de caja',
            responsable: e.responsable || 'Naida'
          }))
        );
      }

      if (res.ventas?.length) {
        this.boletas.set(
          res.ventas.map(v => {
            const piezas = (v.detalles ?? []).reduce((s: number, d: any) => s + (d.cantidad_piezas || 0), 0);
            const dt = new Date(v.fecha_venta);
            const { nivel } = this.nivelPorCantidad(piezas);
            return {
              numero: `B001-${String(124 + v.id_venta).padStart(5, '0')}`,
              fecha: dt.toLocaleDateString('es-PE'),
              hora: dt.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
              tipoVenta: 'En el momento',
              nivel,
              precioEtiqueta: `${nivel} aplicado`,
              metodoPago: (v.metodo_pago === 'Yape' ? 'Yape' : 'Efectivo') as MetodoPago,
              estado: 'Emitida',
              total: Number(v.total),
              piezas,
              items: (v.detalles ?? []).map((d: any) => ({
                codigo: `ID-${d.producto_id}`,
                nombre: `Producto #${d.producto_id}`,
                talla: '-',
                color: '-',
                cantidad: d.cantidad_piezas,
                precioUnitario: d.cantidad_piezas ? Number(d.sub_total) / d.cantidad_piezas : 0,
                subtotal: Number(d.sub_total)
              }))
            };
          })
        );
      }

      if (res.lotes?.length) {
        this.lotes.set(
          res.lotes.map(l => ({
            codigo: l.id_lote,
            producto: `Producto #${l.producto_id}`,
            productoCodigo: `ID-${l.producto_id}`,
            piezas: l.cant_piezas_pedidas ?? 0,
            estado: (l.estado as EstadoLote) || 'Corte',
            entregaPrevista: l.fecha_recepcion ? new Date(l.fecha_recepcion).toLocaleDateString('es-PE') : '20/11',
            taller: 'Taller Rosita',
            responsable: 'Carmen'
          }))
        );
      }
    });
  }

  readonly productosBajoStock = computed(() =>
    this.productos().filter(p => p.stock <= p.stockMinimo)
  );

  readonly ventasHoyTotal = computed(() =>
    this.boletas().reduce((acc, b) => acc + b.total, 0)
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
    const numero = `B001-${String(129 + this.boletas().length).padStart(5, '0')}`;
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

    const idMap = this.productoIdMap();
    const detalles = items
      .filter(i => idMap[i.codigo])
      .map(i => ({
        producto_id: idMap[i.codigo],
        cantidad_piezas: i.cantidad,
        precio_unitario: i.precioUnitario
      }));

    if (detalles.length) {
      this.http
        .post(`${this.apiUrl}/ventas/`, {
          metodo_pago: metodoPago,
          usuario_id: 1,
          caja_realizacion_id: this.cajaIdActual(),
          detalles
        })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }

    return nueva;
  }

  private descontarStockPorVenta(items: VentaItem[], boletaNum: string): void {
    this.productos.update(prods =>
      prods.map(p => {
        const usado = items.filter(i => i.codigo === p.codigo).reduce((s, i) => s + i.cantidad, 0);
        if (!usado) return p;
        const nuevoSaldo = Math.max(0, p.stock - usado);
        this.kardex.update(k => [
          { id: `K-${Date.now()}-${p.codigo}`, productoCodigo: p.codigo, fecha: '16/11 · Hoy', tipo: 'Salida', cantidadTexto: `−${usado}`, saldo: nuevoSaldo, motivo: `Venta · ${boletaNum}` },
          ...k
        ]);
        return { ...p, stock: nuevoSaldo };
      })
    );
  }

  registrarCambio(cambio: Omit<CambioRegistro, 'codigo' | 'fecha'>): CambioRegistro {
    const codigo = `C-000${17 + this.cambios().length}`;
    const registro: CambioRegistro = { ...cambio, codigo, fecha: '16 de noviembre de 2026 · Hoy' };
    this.cambios.update(list => [registro, ...list]);

    const idMap = this.productoIdMap();
    const devId = idMap[cambio.prendaDevuelta.codigo];
    const newId = idMap[cambio.prendaEntregada.codigo];
    if (devId && newId) {
      this.http
        .post(`${this.apiUrl}/cambios/`, {
          venta_id: 1,
          producto_devuelto_id: devId,
          producto_nuevo_id: newId,
          cantidad_devuelta: 1,
          precio_unit_devuelto: cambio.prendaDevuelta.precioPagado,
          cantidad_nueva: 1,
          precio_unit_nuevo: cambio.prendaEntregada.precioVigente,
          observacion: cambio.nivelConservado,
          usuario_id: 1
        })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
    return registro;
  }

  registrarEgreso(egreso: Omit<EgresoCaja, 'id' | 'hora'>): void {
    const ahora = new Date();
    const hora = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    this.egresos.update(list => [{ ...egreso, id: `EG-${Date.now()}`, hora }, ...list]);

    this.http
      .post(`${this.apiUrl}/caja/egresos`, {
        caja_realizacion_id: this.cajaIdActual(),
        usuario_id: 1,
        concepto: egreso.concepto,
        detalle: egreso.detalle,
        importe: egreso.importe,
        pagado_con: egreso.pagadoCon,
        responsable: egreso.responsable
      })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }

  guardarCliente(cliente: Omit<Cliente, 'id' | 'pedidos' | 'comprado' | 'activo'>, editId?: string): void {
    const partes = cliente.nombre.trim().split(/\s+/);
    const nombre = partes[0] || cliente.nombre;
    const apellido = partes.slice(1).join(' ');
    const payload = {
      nombre,
      apellido,
      telefono: cliente.telefono,
      dni: cliente.documento.length <= 8 ? cliente.documento : undefined,
      ruc: cliente.documento.length > 8 ? cliente.documento : undefined,
      ciudad: cliente.ciudad,
      nombre_negocio: cliente.negocio
    };

    if (editId) {
      this.clientes.update(list => list.map(c => (c.id === editId ? { ...c, ...cliente } : c)));
      const numId = this.clienteIdMap()[editId];
      if (numId) {
        this.http.put(`${this.apiUrl}/clientes/${numId}`, payload).pipe(catchError(() => of(null))).subscribe();
      }
      return;
    }

    const tempId = `CL-${Date.now()}`;
    this.clientes.update(list => [{ ...cliente, id: tempId, pedidos: 0, comprado: 0, activo: true }, ...list]);
    this.http
      .post<any>(`${this.apiUrl}/clientes/`, payload)
      .pipe(catchError(() => of(null)))
      .subscribe(created => {
        if (created?.id_cliente) {
          this.clienteIdMap.update(m => ({ ...m, [tempId]: created.id_cliente }));
        }
      });
  }

  toggleClienteActivo(id: string): void {
    this.clientes.update(list => list.map(c => (c.id === id ? { ...c, activo: !c.activo } : c)));
  }

  guardarProveedor(prov: Omit<Proveedor, 'id' | 'activo'>, editId?: string): void {
    const payload = {
      nombre: prov.nombre,
      apellido: prov.contacto,
      ruc: prov.ruc || undefined,
      telefono: prov.telefono,
      material: `${prov.material} · ${prov.precioReferencia}`
    };

    if (editId) {
      this.proveedores.update(list => list.map(p => (p.id === editId ? { ...p, ...prov } : p)));
      const numId = this.proveedorIdMap()[prov.nombre];
      if (numId) {
        this.http.put(`${this.apiUrl}/proveedores/${numId}`, payload).pipe(catchError(() => of(null))).subscribe();
      }
      return;
    }

    this.proveedores.update(list => [{ ...prov, id: `PR-${Date.now()}`, activo: true }, ...list]);
    this.http
      .post<any>(`${this.apiUrl}/proveedores/`, payload)
      .pipe(catchError(() => of(null)))
      .subscribe(created => {
        if (created?.id_proveedor) {
          this.proveedorIdMap.update(m => ({ ...m, [prov.nombre]: created.id_proveedor }));
        }
      });
  }

  toggleProveedorActivo(id: string): void {
    this.proveedores.update(list => list.map(p => (p.id === id ? { ...p, activo: !p.activo } : p)));
  }

  registrarCompra(compra: Omit<CompraMaterial, 'id' | 'fecha'>): void {
    this.compras.update(list => [{ ...compra, id: `CM-${Date.now()}`, fecha: '16/11/2026' }, ...list]);
    const provId = this.proveedorIdMap()[compra.proveedor] ?? 1;
    this.http
      .post(`${this.apiUrl}/compras/`, {
        usuario_id: 1,
        caja_realizacion_id: this.cajaIdActual(),
        cant_recibidas: compra.cantidad,
        cant_devueltas: 0,
        detalles: [{ insumos_id: 1, proveedor_id: provId, cant_por_insumo: compra.cantidad }]
      })
      .pipe(catchError(() => of(null)))
      .subscribe();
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
      seguimiento: [{ estado: pedido.estado, fecha: '16/11 · Hoy', detalle: 'Pedido registrado' }]
    };
    this.pedidosProvincia.update(list => [nuevo, ...list]);
    return nuevo;
  }

  actualizarEstadoPedido(id: string, estado: EstadoPedidoProvincia, fecha: string, observacion: string): void {
    this.pedidosProvincia.update(list =>
      list.map(p =>
        p.id === id
          ? { ...p, estado, seguimiento: [...p.seguimiento, { estado, fecha, detalle: observacion || 'Estado actualizado' }] }
          : p
      )
    );
  }

  eliminarPedidoProvincia(id: string): void {
    this.pedidosProvincia.update(list => list.filter(p => p.id !== id));
  }

  actualizarProducto(codigo: string, cambios: Partial<ProductoCatalogo>): void {
    this.productos.update(list => list.map(p => (p.codigo === codigo ? { ...p, ...cambios } : p)));
    const numId = this.productoIdMap()[codigo];
    if (numId) {
      this.http
        .put(`${this.apiUrl}/productos/${numId}`, {
          nombre: cambios.nombre,
          talla: cambios.tallaPorDefecto,
          color: cambios.colorPorDefecto,
          stock_minimo: cambios.stockMinimo,
          precio_venta: cambios.precioUnidad
        })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
  }

  actualizarEstructuraCosto(codigo: string, datos: Partial<EstructuraCosto>): void {
    this.costosPrecios.update(list => list.map(c => (c.codigo === codigo ? { ...c, ...datos } : c)));
    this.http.put(`${this.apiUrl}/costos/${codigo}`, datos).pipe(catchError(() => of(null))).subscribe();
  }

  crearLote(lote: Omit<LoteProduccion, 'codigo'>): LoteProduccion {
    const codigo = `L-0${35 + this.lotes().length}`;
    const nuevo = { ...lote, codigo };
    this.lotes.update(list => [nuevo, ...list]);

    const prodId = this.productoIdMap()[lote.productoCodigo];
    if (prodId) {
      this.http
        .post<any>(`${this.apiUrl}/produccion/lotes`, {
          producto_id: prodId,
          taller_id: 1,
          cant_piezas_pedidas: lote.piezas,
          estado: lote.estado
        })
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
    return nuevo;
  }

  actualizarEstadoLote(codigo: string, estado: EstadoLote): void {
    this.lotes.update(list => list.map(l => (l.codigo === codigo ? { ...l, estado } : l)));
    this.http.put(`${this.apiUrl}/produccion/lotes/${codigo}/estado`, { estado }).pipe(catchError(() => of(null))).subscribe();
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
            { id: `K-${Date.now()}`, productoCodigo: p.codigo, fecha, tipo: 'Entrada', cantidadTexto: `+${cantidadBuena}`, saldo: nuevoSaldo, motivo: `Entrega · ${lote.taller} (lote ${lote.codigo})` },
            ...k
          ]);
          return { ...p, stock: nuevoSaldo };
        })
      );
    }
    this.http
      .post(`${this.apiUrl}/produccion/lotes/${codigo}/recepcion`, {
        cantidad_recibida: cantidadBuena,
        prendas_observadas: 0,
        usuario_id: 1
      })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }

  abrirCaja(montoInicial: number, observacion: string): void {
    this.montoApertura.set(montoInicial);
    this.observacionApertura.set(observacion);
    this.cajaAbierta.set(true);
    this.http
      .post<any>(`${this.apiUrl}/caja/abrir`, {
        usuario_id: 1,
        monto_inicial: montoInicial
      })
      .pipe(catchError(() => of(null)))
      .subscribe(res => {
        if (res?.id_caja_realizacion) {
          this.cajaIdActual.set(res.id_caja_realizacion);
        }
      });
  }

  cerrarCaja(efectivoContado: number, yapeContado: number, motivoDiferencia?: string): void {
    this.cajaAbierta.set(false);
    this.http
      .put(`${this.apiUrl}/caja/${this.cajaIdActual()}/cerrar`, {
        efectivo_contado: efectivoContado,
        yape_contado: yapeContado,
        motivo_diferencia: motivoDiferencia || null,
        detalles_denominacion: []
      })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }

  iniciarSesion(usuario: string, password: string): void {
    const nombreFormateado = usuario.charAt(0).toUpperCase() + usuario.slice(1);
    this.usuarioActual.set(nombreFormateado);
    this.http
      .post<any>(`${this.apiUrl}/auth/login`, { usuario, password })
      .pipe(catchError(() => of(null)))
      .subscribe(res => {
        if (res?.nombre) {
          this.usuarioActual.set(res.nombre);
        }
      });
  }
}
