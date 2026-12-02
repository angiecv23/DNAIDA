
import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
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
        path: 'inventario',
        loadComponent: () =>
          import('./features/inventario/inventario').then(m => m.Inventario)
      },
      {
        path: 'caja',
        loadComponent: () =>
          import('./features/caja/caja').then(m => m.Caja)
      },
      {
        path: 'pedidos-provinciales',
        loadComponent: () =>
          import('./features/pedidos-provincia/pedidos-provincia')
            .then(m => m.PedidosProvincia)
      },
      {
        path: 'compras',
        loadComponent: () =>
          import('./features/abastecimiento/abastecimiento')
            .then(m => m.Abastecimiento)
      },
      {
        path: 'costos',
        loadComponent: () =>
          import('./features/costos-precios/costos-precios')
            .then(m => m.CostosPrecios)
      },
      {
        path: 'reportes',
        loadComponent: () =>
          import('./features/reportes/reportes').then(m => m.Reportes)
      },
      {
        path: 'produccion',
        loadComponent: () =>
          import('./features/produccion/produccion').then(m => m.Produccion)
      },
      {
        path: 'asistente-ia',
        loadComponent: () =>
          import('./features/asistente-ia/asistente-ia')
            .then(m => m.AsistenteIa)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
