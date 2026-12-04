import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/auth').then(m => m.Auth)
  },
  {
    path: 'login/recuperar',
    loadComponent: () =>
      import('./features/auth/recuperar-contrasena').then(m => m.RecuperarContrasena)
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'ventas/historial',
        loadComponent: () =>
          import('./features/ventas/historial-ventas').then(m => m.HistorialVentas)
      },
      {
        path: 'ventas/boleta/:numero',
        loadComponent: () =>
          import('./features/ventas/boleta-emitida').then(m => m.BoletaEmitida)
      },
      {
        path: 'ventas',
        loadComponent: () =>
          import('./features/ventas/ventas').then(m => m.Ventas)
      },
      {
        path: 'cambios',
        loadComponent: () =>
          import('./features/cambios/cambios').then(m => m.Cambios)
      },
      {
        path: 'inventario/kardex/:codigo',
        loadComponent: () =>
          import('./features/inventario/kardex-producto').then(m => m.KardexProducto)
      },
      {
        path: 'inventario',
        loadComponent: () =>
          import('./features/inventario/inventario').then(m => m.Inventario)
      },
      {
        path: 'productos/editar/:codigo',
        loadComponent: () =>
          import('./features/productos/editar-producto').then(m => m.EditarProducto)
      },
      {
        path: 'productos',
        loadComponent: () =>
          import('./features/productos/productos').then(m => m.Productos)
      },
      {
        path: 'caja/apertura',
        loadComponent: () =>
          import('./features/caja/apertura-caja').then(m => m.AperturaCaja)
      },
      {
        path: 'caja/egreso',
        loadComponent: () =>
          import('./features/caja/registrar-egreso').then(m => m.RegistrarEgreso)
      },
      {
        path: 'caja',
        loadComponent: () =>
          import('./features/caja/caja').then(m => m.Caja)
      },
      {
        path: 'pedidos-provinciales/nuevo',
        loadComponent: () =>
          import('./features/pedidos-provincia/pedido-provincia-form').then(
            m => m.PedidoProvinciaForm
          )
      },
      {
        path: 'pedidos-provinciales/editar/:id',
        loadComponent: () =>
          import('./features/pedidos-provincia/pedido-provincia-form').then(
            m => m.PedidoProvinciaForm
          )
      },
      {
        path: 'pedidos-provinciales/:id',
        loadComponent: () =>
          import('./features/pedidos-provincia/pedido-provincia-detalle').then(
            m => m.PedidoProvinciaDetalle
          )
      },
      {
        path: 'pedidos-provinciales',
        loadComponent: () =>
          import('./features/pedidos-provincia/pedidos-provincia').then(
            m => m.PedidosProvincia
          )
      },
      {
        path: 'clientes',
        loadComponent: () =>
          import('./features/clientes/clientes').then(m => m.Clientes)
      },
      {
        path: 'compras',
        loadComponent: () =>
          import('./features/abastecimiento/abastecimiento').then(m => m.Abastecimiento)
      },
      {
        path: 'proveedores',
        loadComponent: () =>
          import('./features/proveedores/proveedores').then(m => m.Proveedores)
      },
      {
        path: 'costos/editar/:codigo',
        loadComponent: () =>
          import('./features/costos-precios/editar-costo').then(m => m.EditarCosto)
      },
      {
        path: 'costos',
        loadComponent: () =>
          import('./features/costos-precios/costos-precios').then(m => m.CostosPrecios)
      },
      {
        path: 'reportes',
        loadComponent: () =>
          import('./features/reportes/reportes').then(m => m.Reportes)
      },
      {
        path: 'produccion/lote/:codigo',
        loadComponent: () =>
          import('./features/produccion/detalle-lote').then(m => m.DetalleLote)
      },
      {
        path: 'produccion',
        loadComponent: () =>
          import('./features/produccion/produccion').then(m => m.Produccion)
      },
      {
        path: 'asistente-ia',
        loadComponent: () =>
          import('./features/asistente-ia/asistente-ia').then(m => m.AsistenteIa)
      },
      {
        path: 'usuarios',
        canActivate: [roleGuard('Administradora')],
        loadComponent: () =>
          import('./features/usuarios/usuarios').then(m => m.Usuarios)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
