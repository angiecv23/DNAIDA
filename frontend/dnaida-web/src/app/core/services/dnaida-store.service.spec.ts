import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DnaidaStoreService } from './dnaida-store.service';

describe('DnaidaStoreService', () => {
  let service: DnaidaStoreService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), DnaidaStoreService]
    });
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
      'cambios/',
      'produccion/lotes'
    ];
    for (const ep of endpoints) {
      const req = httpMock.match(`${service.apiUrl}/${ep}`);
      req.forEach(r => {
        if (ep === 'caja/abierta') {
          r.flush({ id_caja_realizacion: 1, monto_inicial: 50 });
        } else if (ep === 'productos/') {
          r.flush([{ id_producto: 1, nombre: 'Polo Dnaida', talla: 'M', color: 'Negro', stock_actual: 20, stock_minimo: 5, precio_venta: 45 }]);
        } else if (ep === 'clientes/') {
          r.flush([{ id_cliente: 1, nombre: 'Ana', apellido: 'Perez', telefono: '999000111', ciudad: 'Lima' }]);
        } else {
          r.flush([]);
        }
      });
    }
  });

  afterEach(() => {
    httpMock.verify();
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
});
