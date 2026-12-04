import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { DnaidaStoreService } from './dnaida-store.service';

describe('DnaidaStoreService', () => {
  let service: DnaidaStoreService;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), AuthService, DnaidaStoreService]
    });
    authService = TestBed.inject(AuthService);
    authService.token.set('test-jwt-token');
    service = TestBed.inject(DnaidaStoreService);
    httpMock = TestBed.inject(HttpTestingController);

    // Responder a las llamadas iniciales de cargarDesdeApi()
    const endpoints = [
      'productos/',
      'costos/',
      'clientes/',
      'proveedores/',
      'ventas/',
      'caja/egresos',
      'caja/abierta',
      'caja/denominaciones',
      'cambios/',
      'compras/',
      'pedidos-provincia/agencias',
      'pedidos-provincia/',
      'produccion/lotes'
    ];
    for (const ep of endpoints) {
      const req = httpMock.match(`${service.apiUrl}/${ep}`);
      req.forEach(r => {
        if (ep === 'caja/abierta') {
          r.flush({ id_caja_realizacion: 1, monto_inicial: 50 });
        } else if (ep === 'productos/') {
          r.flush([{ id_producto: 1, codigo: 'PL-001', nombre: 'Polo Dnaida', talla: 'M', color: 'Negro', stock_actual: 20, stock_minimo: 5, precio_venta: 45 }]);
        } else if (ep === 'clientes/') {
          r.flush([{ id_cliente: 1, nombre: 'Ana', apellido: 'Perez', telefono: '999000111', ciudad: 'Lima', agencia_preferida_id: 1 }]);
        } else if (ep === 'pedidos-provincia/agencias') {
          r.flush([{ id_agencia: 1, nombre: 'Shalom' }]);
        } else if (ep === 'pedidos-provincia/') {
          r.flush([{ venta_id: 4, cliente_id: 1, agencia_transporte_id: 1, estado_envio: 'EMBARCADO' }]);
        } else {
          r.flush([]);
        }
      });
    }
  });

  afterEach(() => {
    httpMock.verify();
    authService.logout();
  });

  it('should be created and load productos & clientes from API', () => {
    expect(service).toBeTruthy();
    expect(service.productos().length).toBe(1);
    expect(service.clientes().length).toBe(1);
  });

  it('should POST new cliente to backend API', () => {
    service.guardarCliente({
      nombre: 'Cliente Test',
      documento: '12345678',
      telefono: '999888777',
      negocio: 'Boutique Test',
      ciudad: 'Lima',
      agenciaPreferida: 'Shalom'
    });

    const req = httpMock.expectOne(`${service.apiUrl}/clientes/`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.nombre).toBe('Cliente');
    expect(req.request.body.apellido).toBe('Test');
    req.flush({ id_cliente: 99 });
  });

  it('should POST egreso to backend API and update egresos signal', () => {
    const initialCount = service.egresos().length;
    service.registrarEgreso({
      concepto: 'Luz',
      detalle: 'Recibo test',
      importe: 45,
      pagadoCon: 'Efectivo de caja',
      responsable: 'Naida'
    });

    expect(service.egresos().length).toBe(initialCount + 1);
    const req = httpMock.expectOne(`${service.apiUrl}/caja/egresos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.importe).toBe(45);
    req.flush({ id_egreso: 1 });
  });

  it('should POST abrirCaja and PUT cerrarCaja to backend API', () => {
    service.abrirCaja(120, 'Apertura test');
    const reqAbrir = httpMock.expectOne(`${service.apiUrl}/caja/abrir`);
    expect(reqAbrir.request.method).toBe('POST');
    expect(reqAbrir.request.body.monto_inicial).toBe(120);
    reqAbrir.flush({ id_caja_realizacion: 10 });

    service.cerrarCaja(300, 150, 'Sin novedad');
    const reqCerrar = httpMock.expectOne(`${service.apiUrl}/caja/10/cerrar`);
    expect(reqCerrar.request.method).toBe('PUT');
    expect(reqCerrar.request.body.efectivo_contado).toBe(300);
    reqCerrar.flush({ id_caja_realizacion: 10, estado: 'CERRADA' });
  });

  it('should load pedidosProvincia and PUT estado updates to backend API', () => {
    expect(service.pedidosProvincia().length).toBe(1);
    const pedidoId = service.pedidosProvincia()[0].id;
    service.actualizarEstadoPedido(pedidoId, 'Entregado', 'Hoy', 'Recibido conforme');

    const req = httpMock.expectOne(`${service.apiUrl}/pedidos-provincia/4/estado`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.estado_envio).toBe('ENTREGADO');
    req.flush({ venta_id: 4, estado_envio: 'ENTREGADO' });

    service.eliminarPedidoProvincia(pedidoId);
    const reqDel = httpMock.expectOne(`${service.apiUrl}/pedidos-provincia/4`);
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(null);
  });

  it('should PUT activo toggle for cliente to backend API', () => {
    const cliId = service.clientes()[0].id;
    service.toggleClienteActivo(cliId);

    const req = httpMock.expectOne(`${service.apiUrl}/clientes/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.activo).toBe(false);
    req.flush({ id_cliente: 1, activo: false });
  });
});
