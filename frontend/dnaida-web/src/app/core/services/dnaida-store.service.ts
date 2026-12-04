import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import {
  AgenciaApi,
  CajaApi,
  CambioApi,
  ClienteApi,
  CompraApi,
  DenominacionApi,
  EgresoApi,
  EstructuraCostoApi,
  LoteApi,
  PedidoProvinciaApi,
  ProductoApi,
  ProveedorApi,
  VentaApi
} from '../models/api.models';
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
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly apiUrl = environment.apiUrl;

  readonly backendConectado = signal(false);
  readonly cargando = signal(false);
  readonly ultimoError = signal<string | null>(null);
  readonly cajaIdActual = signal<number>(0);
  readonly usuarioIdActual = signal<number>(1);
  readonly productoIdMap = signal<Record<string, number>>({});
  readonly clienteIdMap = signal<Record<string, number>>({});
  readonly proveedorIdMap = signal<Record<string, number>>({});
  readonly ventaIdMap = signal<Record<string, number>>({});
  readonly pedidoVentaIdMap = signal<Record<string, number>>({});
  readonly agenciaNombreIdMap = signal<Record<string, number>>({});

  readonly usuarioActual = signal('Naida');
  readonly cajaAbierta = signal(false);
  readonly montoApertura = signal(0);
  readonly cierreAnterior = signal(0);
  readonly observacionApertura = signal('');

  readonly productos = signal<ProductoCatalogo[]>([]);

  readonly boletas = signal<BoletaVenta[]>([]);

  readonly cambios = signal<CambioRegistro[]>([]);

  readonly kardex = signal<MovimientoKardex[]>([]);

  readonly denominacionesIniciales = signal<DenominacionCaja[]>([]);

  readonly egresos = signal<EgresoCaja[]>([]);

  readonly clientes = signal<Cliente[]>([]);

  readonly pedidosProvincia = signal<PedidoProvincia[]>([]);

  readonly proveedores = signal<Proveedor[]>([]);

  readonly cotizaciones = signal<CotizacionProveedor[]>([]);

  readonly compras = signal<CompraMaterial[]>([]);

  readonly costosPrecios = signal<EstructuraCosto[]>([]);

  readonly lotes = signal<LoteProduccion[]>([]);

  readonly sugerenciasIA = signal<SugerenciaIA[]>([]);

  constructor() {
    this.sincronizarSesionDesdeAuth();
    if (this.auth.estaAutenticado()) {
      this.cargarDesdeApi();
    }
  }

  sincronizarSesionDesdeAuth(): void {
    const sesion = this.auth.usuario();
    if (sesion) {
      this.usuarioActual.set(sesion.nombre);
      this.usuarioIdActual.set(sesion.id_usuario);
    }
  }

  private reportarError(mensaje: string): void {
    this.ultimoError.set(mensaje);
    this.toast.error(mensaje);
  }

  private fechaHoyCorta(): string {
    return new Date().toLocaleDateString('es-PE');
  }

  private fechaHoyLarga(): string {
    return `${new Date().toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })} · Hoy`;
  }

  private fechaHoyDiaMes(): string {
    return `${new Date().toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit'
    })} · Hoy`;
  }

  private mapEstadoPedidoDesdeApi(estado?: string): EstadoPedidoProvincia {
    const norm = (estado || '').toUpperCase();
    if (norm === 'ENTREGADO') return 'Entregado';
    if (norm === 'DEPOSITADO') return 'Depositado';
    if (norm === 'ENVIADO' || norm === 'EMBARCADO') return 'Enviado';
    if (norm === 'PAGADO') return 'Pagado';
    if (norm === 'AUTORIZADO') return 'Autorizado';
    return 'Cotizado';
  }

  private mapEstadoPedidoHaciaApi(estado: EstadoPedidoProvincia): string {
    const mapa: Record<EstadoPedidoProvincia, string> = {
      Cotizado: 'PREPARACION',
      Autorizado: 'AUTORIZADO',
      Pagado: 'PAGADO',
      Enviado: 'EMBARCADO',
      Entregado: 'ENTREGADO',
      Depositado: 'DEPOSITADO'
    };
    return mapa[estado] ?? estado.toUpperCase();
  }

  cargarDesdeApi(): void {
    this.cargando.set(true);
    this.ultimoError.set(null);
    forkJoin({
      productos: this.http.get<ProductoApi[]>(`${this.apiUrl}/productos/`).pipe(catchError(() => of(null))),
      costos: this.http.get<EstructuraCostoApi[]>(`${this.apiUrl}/costos/`).pipe(catchError(() => of(null))),
      clientes: this.http.get<ClienteApi[]>(`${this.apiUrl}/clientes/`).pipe(catchError(() => of(null))),
      proveedores: this.http.get<ProveedorApi[]>(`${this.apiUrl}/proveedores/`).pipe(catchError(() => of(null))),
      ventas: this.http.get<VentaApi[]>(`${this.apiUrl}/ventas/`).pipe(catchError(() => of(null))),
      egresos: this.http.get<EgresoApi[]>(`${this.apiUrl}/caja/egresos`).pipe(catchError(() => of(null))),
      cajaAbierta: this.http.get<CajaApi>(`${this.apiUrl}/caja/abierta`).pipe(catchError(() => of(null))),
      denominaciones: this.http.get<DenominacionApi[]>(`${this.apiUrl}/caja/denominaciones`).pipe(catchError(() => of(null))),
      cambios: this.http.get<CambioApi[]>(`${this.apiUrl}/cambios/`).pipe(catchError(() => of(null))),
      compras: this.http.get<CompraApi[]>(`${this.apiUrl}/compras/`).pipe(catchError(() => of(null))),
      agencias: this.http.get<AgenciaApi[]>(`${this.apiUrl}/pedidos-provincia/agencias`).pipe(catchError(() => of(null))),
      pedidosProvincia: this.http.get<PedidoProvinciaApi[]>(`${this.apiUrl}/pedidos-provincia/`).pipe(catchError(() => of(null))),
      lotes: this.http.get<LoteApi[]>(`${this.apiUrl}/produccion/lotes`).pipe(catchError(() => of(null)))
    }).subscribe(res => {
      this.cargando.set(false);
      const prodById = new Map<number, ProductoApi>();
      const agenciaById = new Map<number, AgenciaApi>();
      const clienteById = new Map<number, ClienteApi>();
      const proveedorById = new Map<number, ProveedorApi>();

      const agenciaNombreMap: Record<string, number> = {};
      for (const ag of res.agencias ?? []) {
        agenciaById.set(ag.id_agencia, ag);
        if (ag.nombre) {
          agenciaNombreMap[ag.nombre.toLowerCase()] = ag.id_agencia;
        }
      }
      this.agenciaNombreIdMap.set(agenciaNombreMap);

      if (res.productos) {
        this.backendConectado.set(true);
        const prodMap: Record<string, number> = {};
        const costosMap = new Map((res.costos ?? []).map(c => [c.codigo, c]));
        this.productos.set(
          res.productos.map(p => {
            prodById.set(p.id_producto, p);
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

      if (Array.isArray(res.costos)) {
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
            clienteById.set(c.id_cliente, c);
            const idStr = `CL-${c.id_cliente}`;
            cliMap[idStr] = c.id_cliente;
            const ag = c.agencia_preferida_id != null ? agenciaById.get(c.agencia_preferida_id) : undefined;
            return {
              id: idStr,
              nombre: `${c.nombre}${c.apellido ? ' ' + c.apellido : ''}`.trim(),
              telefono: c.telefono || '',
              documento: c.ruc || c.dni || '',
              negocio: c.nombre_negocio || '',
              ciudad: c.ciudad || '',
              agenciaPreferida: ag?.nombre || 'Shalom',
              pedidos: c.total_pedidos || 0,
              comprado: 0,
              activo: c.activo ?? true
            };
          })
        );
        this.clienteIdMap.set(cliMap);
      }

      if (res.proveedores) {
        const provMap: Record<string, number> = {};
        this.proveedores.set(
          res.proveedores.map(p => {
            proveedorById.set(p.id_proveedor, p);
            const idStr = `PR-${p.id_proveedor}`;
            provMap[p.nombre] = p.id_proveedor;
            provMap[idStr] = p.id_proveedor;
            const [mat, precio] = (p.material || '').split('·').map((s: string) => s.trim());
            return {
              id: idStr,
              nombre: p.nombre,
              ruc: p.ruc || '',
              material: mat || p.material || '',
              precioReferencia: precio || 'Por cotizar',
              contacto: p.apellido || 'Contacto',
              telefono: p.telefono || '',
              activo: p.activo ?? true
            };
          })
        );
        this.proveedorIdMap.set(provMap);
      }

      if (res.cajaAbierta) {
        this.cajaAbierta.set(true);
        this.cajaIdActual.set(Number(res.cajaAbierta.id_caja_realizacion));
        this.montoApertura.set(Number(res.cajaAbierta.monto_inicial ?? 0));
      } else {
        this.cajaAbierta.set(false);
        this.cajaIdActual.set(0);
        this.montoApertura.set(0);
      }

      if (Array.isArray(res.denominaciones)) {
        this.denominacionesIniciales.set(
          res.denominaciones.map(d => ({
            id: String(d.id_tipo_dinero),
            etiqueta: d.tipo,
            valor: Number(d.valor),
            cantidad: 0
          }))
        );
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

      const ventasById = new Map<number, VentaApi>();
      if (Array.isArray(res.ventas)) {
        const vMap: Record<string, number> = {};
        this.boletas.set(
          res.ventas.map(v => {
            ventasById.set(v.id_venta, v);
            const piezas = (v.detalles ?? []).reduce((s, d) => s + (d.cantidad_piezas || 0), 0);
            const dt = new Date(v.fecha_venta);
            const { nivel } = this.nivelPorCantidad(piezas);
            const numero = `B001-${String(124 + v.id_venta).padStart(5, '0')}`;
            vMap[numero] = v.id_venta;
            return {
              numero,
              fecha: dt.toLocaleDateString('es-PE'),
              hora: dt.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
              tipoVenta: 'En el momento',
              nivel,
              precioEtiqueta: `${nivel} aplicado`,
              metodoPago: (v.metodo_pago === 'Yape' ? 'Yape' : 'Efectivo') as MetodoPago,
              estado: 'Emitida',
              total: Number(v.total),
              piezas,
              items: (v.detalles ?? []).map(d => {
                const prod = prodById.get(d.producto_id);
                return {
                  codigo: prod?.codigo || `ID-${d.producto_id}`,
                  nombre: prod?.nombre || `Producto #${d.producto_id}`,
                  talla: prod?.talla || '-',
                  color: prod?.color || '-',
                  cantidad: d.cantidad_piezas,
                  precioUnitario: d.cantidad_piezas ? Number(d.sub_total) / d.cantidad_piezas : 0,
                  subtotal: Number(d.sub_total)
                };
              })
            };
          })
        );
        this.ventaIdMap.set(vMap);
      }

      if (Array.isArray(res.cambios)) {
        this.cambios.set(
          res.cambios.map(c => {
            const dev = c.producto_devuelto_id != null ? prodById.get(c.producto_devuelto_id) : undefined;
            const nuevo = c.producto_nuevo_id != null ? prodById.get(c.producto_nuevo_id) : undefined;
            const dt = c.fecha_cambio ? new Date(c.fecha_cambio) : new Date();
            return {
              codigo: `C-${String(c.id_cambio_mercaderia).padStart(5, '0')}`,
              fecha: dt.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }),
              boletaOriginal: `B001-${String(124 + c.venta_id).padStart(5, '0')}`,
              prendaDevuelta: {
                codigo: dev?.codigo || `ID-${c.producto_devuelto_id ?? 0}`,
                nombre: dev?.nombre || `Producto #${c.producto_devuelto_id ?? 0}`,
                talla: dev?.talla || '-',
                color: dev?.color || '-',
                precioPagado: Number(c.precio_unit_devuelto ?? 0)
              },
              prendaEntregada: {
                codigo: nuevo?.codigo || `ID-${c.producto_nuevo_id ?? 0}`,
                nombre: nuevo?.nombre || `Producto #${c.producto_nuevo_id ?? 0}`,
                talla: nuevo?.talla || '-',
                color: nuevo?.color || '-',
                precioVigente: Number(c.precio_unit_nuevo ?? 0)
              },
              nivelConservado: c.observacion || c.tipo_diferencia || 'Cambio registrado',
              diferencia: Number(c.diferencia_monto ?? 0)
            };
          })
        );
      }

      if (Array.isArray(res.compras)) {
        this.compras.set(
          res.compras.map(c => {
            const det = (c.detalles ?? [])[0];
            const prov = det ? proveedorById.get(det.proveedor_id) : null;
            const cantidad = Number(det?.cant_por_insumo ?? c.cant_recibidas ?? 0);
            const total = Number(c.total ?? 0);
            return {
              id: `CM-${c.id_compra}`,
              fecha: c.fecha_compra ? new Date(c.fecha_compra).toLocaleDateString('es-PE') : this.fechaHoyCorta(),
              material: prov?.material?.split('·')[0]?.trim() || 'Insumo',
              modalidad: cantidad >= 12 ? 'Por mayor' : 'Por menor',
              color: '-',
              cantidad,
              unidad: 'Unidades',
              precioUnitario: cantidad > 0 ? total / cantidad : total,
              total,
              proveedor: prov?.nombre || 'Proveedor'
            };
          })
        );
      }

      if (Array.isArray(res.pedidosProvincia)) {
        const pvMap: Record<string, number> = {};
        const compradoPorCliente = new Map<string, number>();
        this.pedidosProvincia.set(
          res.pedidosProvincia.map(p => {
            const idStr = `PV-${String(p.venta_id).padStart(4, '0')}`;
            pvMap[idStr] = p.venta_id;
            const cli = clienteById.get(p.cliente_id);
            const ag = agenciaById.get(p.agencia_transporte_id);
            const venta = ventasById.get(p.venta_id);
            const primerDet = (venta?.detalles ?? [])[0];
            const prod = primerDet ? prodById.get(primerDet.producto_id) : null;
            const piezasTotal = (venta?.detalles ?? []).reduce((s, d) => s + (d.cantidad_piezas || 0), 0);
            const total = Number(venta?.total ?? 0);
            const estado = this.mapEstadoPedidoDesdeApi(p.estado_envio);
            const fechaBase = venta?.fecha_venta
              ? new Date(venta.fecha_venta).toLocaleDateString('es-PE')
              : this.fechaHoyCorta();
            const cliIdStr = `CL-${p.cliente_id}`;
            compradoPorCliente.set(cliIdStr, (compradoPorCliente.get(cliIdStr) ?? 0) + total);
            return {
              id: idStr,
              clienteId: cliIdStr,
              clienteNombre: cli ? `${cli.nombre}${cli.apellido ? ' ' + cli.apellido : ''}`.trim() : `Cliente #${p.cliente_id}`,
              clienteTelefono: cli?.telefono || '',
              negocio: cli?.nombre_negocio || '',
              destino: cli?.ciudad || 'Provincia',
              articulo: prod?.nombre || 'Pedido provincial',
              precioPorPieza: piezasTotal > 0 ? total / piezasTotal : 0,
              piezasRosa: piezasTotal,
              piezasCeleste: 0,
              piezasTotal,
              taller: 'Taller Rosita',
              responsable: this.usuarioActual(),
              agencia: ag?.nombre || 'Shalom',
              modalidad: 'Agencia',
              pasaje: 0,
              formaPago: venta?.metodo_pago === 'Contra entrega' ? 'Contra entrega' : 'Adelantado',
              adelanto: 0,
              totalConEnvio: total,
              estado,
              fechaCreacion: fechaBase,
              seguimiento: [{ estado, fecha: fechaBase, detalle: `Estado actual: ${p.estado_envio}` }]
            };
          })
        );
        this.pedidoVentaIdMap.set(pvMap);
        this.clientes.update(list =>
          list.map(c => ({
            ...c,
            comprado: compradoPorCliente.get(c.id) ?? c.comprado
          }))
        );
      }

      if (Array.isArray(res.lotes)) {
        this.lotes.set(
          res.lotes.map(l => {
            const prod = prodById.get(l.producto_id);
            return {
              codigo: l.id_lote,
              producto: prod?.nombre || `Producto #${l.producto_id}`,
              productoCodigo: prod?.codigo || `ID-${l.producto_id}`,
              piezas: l.cant_piezas_pedidas ?? 0,
              estado: (l.estado as EstadoLote) || 'Corte',
              entregaPrevista: l.fecha_recepcion
                ? new Date(l.fecha_recepcion).toLocaleDateString('es-PE')
                : this.fechaHoyCorta(),
              taller: 'Taller Rosita',
              responsable: 'Carmen'
            };
          })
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
      fecha: this.fechaHoyCorta(),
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
        .post<any>(`${this.apiUrl}/ventas/`, {
          metodo_pago: metodoPago,
          usuario_id: this.usuarioIdActual(),
          caja_realizacion_id: this.cajaIdActual() || null,
          detalles
        })
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo registrar la venta en el servidor.');
            return of(null);
          })
        )
        .subscribe(created => {
          if (created?.id_venta) {
            this.ventaIdMap.update(m => ({ ...m, [numero]: created.id_venta }));
          }
        });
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
          { id: `K-${Date.now()}-${p.codigo}`, productoCodigo: p.codigo, fecha: this.fechaHoyDiaMes(), tipo: 'Salida', cantidadTexto: `−${usado}`, saldo: nuevoSaldo, motivo: `Venta · ${boletaNum}` },
          ...k
        ]);
        return { ...p, stock: nuevoSaldo };
      })
    );
  }

  registrarCambio(cambio: Omit<CambioRegistro, 'codigo' | 'fecha'>): CambioRegistro {
    const codigo = `C-000${17 + this.cambios().length}`;
    const registro: CambioRegistro = { ...cambio, codigo, fecha: this.fechaHoyLarga() };
    this.cambios.update(list => [registro, ...list]);

    const idMap = this.productoIdMap();
    const devId = idMap[cambio.prendaDevuelta.codigo];
    const newId = idMap[cambio.prendaEntregada.codigo];
    const ventaId = this.ventaIdMap()[cambio.boletaOriginal] ?? 1;
    if (devId && newId) {
      this.http
        .post(`${this.apiUrl}/cambios/`, {
          venta_id: ventaId,
          producto_devuelto_id: devId,
          producto_nuevo_id: newId,
          cantidad_devuelta: 1,
          precio_unit_devuelto: cambio.prendaDevuelta.precioPagado,
          cantidad_nueva: 1,
          precio_unit_nuevo: cambio.prendaEntregada.precioVigente,
          observacion: cambio.nivelConservado,
          usuario_id: this.usuarioIdActual()
        })
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo registrar el cambio en el servidor.');
            return of(null);
          })
        )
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
        caja_realizacion_id: this.cajaIdActual() || null,
        usuario_id: this.usuarioIdActual(),
        concepto: egreso.concepto,
        detalle: egreso.detalle,
        importe: egreso.importe,
        pagado_con: egreso.pagadoCon,
        responsable: egreso.responsable
      })
      .pipe(
        catchError(err => {
          this.ultimoError.set(err?.error?.detail || 'No se pudo registrar el egreso en el servidor.');
          return of(null);
        })
      )
      .subscribe();
  }

  guardarCliente(
    cliente: Omit<Cliente, 'id' | 'pedidos' | 'comprado' | 'activo'>,
    editId?: string
  ): void {
    const partes = (cliente.nombre || '').trim().split(/\s+/).filter(Boolean);
    const documento = (cliente.documento || '').trim();

    const payload = {
      nombre: partes[0] || '',
      apellido: partes.slice(1).join(' ') || undefined,
      telefono: cliente.telefono?.trim() || undefined,
      dni: documento.length > 0 && documento.length <= 8 ? documento : undefined,
      ruc: documento.length > 8 ? documento : undefined,
      ciudad: cliente.ciudad?.trim() || undefined,
      nombre_negocio: cliente.negocio?.trim() || undefined
    };

    if (!payload.nombre) {
      this.toast.aviso('Ingresa el nombre del cliente.');
      return;
    }

    if (editId) {
      const idReal = this.clienteIdMap()[editId];

      if (!idReal) {
        console.error('No se encontró el ID real del cliente:', editId);
        this.toast.error('No se encontró el registro del cliente en la base de datos. Actualiza la página e inténtalo nuevamente.');
        return;
      }

      this.http.put<any>(`${this.apiUrl}/clientes/${idReal}`, payload).subscribe({
        next: (actualizado) => {
          this.clientes.update(list =>
            list.map(c => c.id === editId ? { ...c, ...cliente, id: editId } : c)
          );

          console.log('Cliente actualizado en Neon:', actualizado);
          this.toast.exito('Cliente actualizado correctamente.');
        },
        error: (error) => {
          console.error('Error al actualizar cliente:', error);
          this.reportarError(error.error?.detail || 'No se pudo actualizar el cliente en la base de datos.');
        }
      });

      return;
    }

    this.http.post<any>(`${this.apiUrl}/clientes/`, payload).subscribe({
      next: (created) => {
        if (!created?.id_cliente) {
          console.error('La API no devolvió el ID del cliente creado:', created);
          this.toast.error('El servidor no confirmó el registro del cliente. Actualiza la lista antes de volver a intentarlo.');
          return;
        }

        const idReal = `CL-${created.id_cliente}`;

        const nuevoCliente: Cliente = {
          ...cliente,
          id: idReal,
          pedidos: created.total_pedidos ?? 0,
          comprado: 0,
          activo: true
        };

        this.clientes.update(list => [nuevoCliente, ...list]);
        this.clienteIdMap.update(map => ({
          ...map,
          [idReal]: created.id_cliente
        }));

        console.log('Cliente guardado en Neon:', created);
        this.toast.exito('Cliente registrado y guardado correctamente.');
      },
      error: (error) => {
        console.error('Error al registrar cliente:', error);
        this.reportarError(error.error?.detail || 'No se pudo guardar el cliente en la base de datos.');
      }
    });
  }

  toggleClienteActivo(id: string): void {
    const actual = this.clientes().find(c => c.id === id);
    if (!actual) return;
    const nuevoEstado = !actual.activo;
    this.clientes.update(list => list.map(c => (c.id === id ? { ...c, activo: nuevoEstado } : c)));

    const idReal = this.clienteIdMap()[id];
    if (idReal) {
      this.http
        .put(`${this.apiUrl}/clientes/${idReal}`, { activo: nuevoEstado })
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo actualizar el estado del cliente.');
            return of(null);
          })
        )
        .subscribe();
    }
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
    const actual = this.proveedores().find(p => p.id === id);
    if (!actual) return;
    const nuevoEstado = !actual.activo;
    this.proveedores.update(list => list.map(p => (p.id === id ? { ...p, activo: nuevoEstado } : p)));

    const idReal = this.proveedorIdMap()[id] ?? this.proveedorIdMap()[actual.nombre];
    if (idReal) {
      this.http
        .put(`${this.apiUrl}/proveedores/${idReal}`, { activo: nuevoEstado })
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo actualizar el estado del proveedor.');
            return of(null);
          })
        )
        .subscribe();
    }
  }

  registrarCompra(compra: Omit<CompraMaterial, 'id' | 'fecha'>): void {
    this.compras.update(list => [{ ...compra, id: `CM-${Date.now()}`, fecha: this.fechaHoyCorta() }, ...list]);
    const provId = this.proveedorIdMap()[compra.proveedor] ?? 1;
    this.http
      .post(`${this.apiUrl}/compras/`, {
        usuario_id: this.usuarioIdActual(),
        caja_realizacion_id: this.cajaIdActual() || null,
        cant_recibidas: compra.cantidad,
        cant_devueltas: 0,
        detalles: [{ insumos_id: 1, proveedor_id: provId, cant_por_insumo: compra.cantidad }]
      })
      .pipe(
        catchError(err => {
          this.ultimoError.set(err?.error?.detail || 'No se pudo registrar la compra en el servidor.');
          return of(null);
        })
      )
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
      fechaCreacion: this.fechaHoyCorta(),
      seguimiento: [{ estado: pedido.estado, fecha: this.fechaHoyDiaMes(), detalle: 'Pedido registrado' }]
    };
    this.pedidosProvincia.update(list => [nuevo, ...list]);

    const clienteIdReal = this.clienteIdMap()[pedido.clienteId];
    const agenciaIdReal = this.agenciaNombreIdMap()[(pedido.agencia || '').toLowerCase()] ?? 1;
    const prodMatch = this.productos().find(p => p.nombre === pedido.articulo);
    const productoIdReal = prodMatch ? this.productoIdMap()[prodMatch.codigo] : undefined;

    if (clienteIdReal) {
      this.http
        .post<any>(`${this.apiUrl}/pedidos-provincia/directo`, {
          cliente_id: clienteIdReal,
          agencia_transporte_id: agenciaIdReal,
          producto_id: productoIdReal ?? null,
          cantidad_piezas: pedido.piezasTotal || 100,
          total: pedido.totalConEnvio,
          metodo_pago: pedido.formaPago,
          estado_envio: this.mapEstadoPedidoHaciaApi(pedido.estado),
          usuario_id: this.usuarioIdActual(),
          caja_realizacion_id: this.cajaIdActual() || null
        })
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo guardar el pedido a provincia.');
            return of(null);
          })
        )
        .subscribe(created => {
          if (created?.venta_id) {
            this.pedidoVentaIdMap.update(m => ({ ...m, [id]: created.venta_id }));
          }
        });
    }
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
    const ventaId = this.pedidoVentaIdMap()[id];
    if (ventaId) {
      this.http
        .put(`${this.apiUrl}/pedidos-provincia/${ventaId}/estado`, {
          estado_envio: this.mapEstadoPedidoHaciaApi(estado)
        })
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo actualizar el estado del pedido.');
            return of(null);
          })
        )
        .subscribe();
    }
  }

  eliminarPedidoProvincia(id: string): void {
    this.pedidosProvincia.update(list => list.filter(p => p.id !== id));
    const ventaId = this.pedidoVentaIdMap()[id];
    if (ventaId) {
      this.http
        .delete(`${this.apiUrl}/pedidos-provincia/${ventaId}`)
        .pipe(
          catchError(err => {
            this.ultimoError.set(err?.error?.detail || 'No se pudo eliminar el pedido a provincia.');
            return of(null);
          })
        )
        .subscribe();
    }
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
        .subscribe(created => {
          if (created?.id_lote && created.id_lote !== codigo) {
            this.lotes.update(list =>
              list.map(l => (l.codigo === codigo ? { ...l, codigo: created.id_lote } : l))
            );
          }
        });
    }
    return nuevo;
  }

  actualizarEstadoLote(codigo: string, estado: EstadoLote): void {
    this.lotes.update(list => list.map(l => (l.codigo === codigo ? { ...l, estado } : l)));
    this.http.put(`${this.apiUrl}/produccion/lotes/${codigo}/estado`, { estado }).pipe(catchError(() => of(null))).subscribe();
  }

  recibirLote(codigo: string, cantidadRecibida: number, fecha: string, prendasObservadas = 0): void {
    const lote = this.lotes().find(l => l.codigo === codigo);
    if (!lote) return;
    const cantidadBuena = Math.max(0, cantidadRecibida - prendasObservadas);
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
        cantidad_recibida: cantidadRecibida,
        prendas_observadas: prendasObservadas,
        usuario_id: this.usuarioIdActual()
      })
      .pipe(
        catchError(err => {
          this.reportarError(err?.error?.detail || 'No se pudo registrar la recepción del lote.');
          return of(null);
        })
      )
      .subscribe();
  }

  eliminarLote(codigo: string): void {
    this.lotes.update(list => list.filter(l => l.codigo !== codigo));
    this.http
      .delete(`${this.apiUrl}/produccion/lotes/${codigo}`)
      .pipe(
        catchError(err => {
          this.reportarError(err?.error?.detail || 'No se pudo eliminar el lote.');
          return of(null);
        })
      )
      .subscribe();
  }

  abrirCaja(montoInicial: number, observacion: string): void {
    this.montoApertura.set(montoInicial);
    this.observacionApertura.set(observacion);
    this.cajaAbierta.set(true);
    this.http
      .post<any>(`${this.apiUrl}/caja/abrir`, {
        usuario_id: this.usuarioIdActual(),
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
    this.auth
      .login(usuario, password)
      .pipe(catchError(() => of(null)))
      .subscribe(res => {
        if (res) {
          this.sincronizarSesionDesdeAuth();
          this.cargarDesdeApi();
        }
      });
  }
}
