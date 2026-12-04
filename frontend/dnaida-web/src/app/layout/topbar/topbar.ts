import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { BreadcrumbComponent, BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb';
import { AuthService } from '../../core/services/auth.service';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [BreadcrumbComponent, RouterLink],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})
export class Topbar implements OnInit, OnDestroy {
  private router = inject(Router);
  readonly auth = inject(AuthService);
  readonly store = inject(DnaidaStoreService);

  fechaActual = (() => {
    const raw = new Intl.DateTimeFormat('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  })();

  breadcrumbItems: BreadcrumbItem[] = [];
  private routerSubscription?: Subscription;

  ngOnInit(): void {
    this.actualizarBreadcrumb();

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.actualizarBreadcrumb());
  }

  actualizarBreadcrumb(): void {
    const ruta = this.router.url.split('?')[0].split('#')[0];
    const segmentos = ruta.split('/').filter(Boolean);

    const nombresRutas: Record<string, string> = {
      dashboard: 'Mi tienda / Gamarra',
      ventas: 'Ventas',
      historial: 'Historial de ventas',
      boleta: 'Boleta emitida',
      cambios: 'Cambios',
      registrar: 'Registrar cambio',
      confirmado: 'Cambio confirmado',
      inventario: 'Inventario',
      kardex: 'Kárdex de producto',
      productos: 'Productos',
      editar: 'Editar',
      caja: 'Caja',
      apertura: 'Apertura de caja',
      egreso: 'Registrar egreso',
      'pedidos-provinciales': 'Pedidos a provincia',
      nuevo: 'Nuevo pedido',
      clientes: 'Clientes',
      compras: 'Compras',
      proveedores: 'Proveedores',
      costos: 'Costos y precios',
      reportes: 'Reportes',
      produccion: 'Producción y taller',
      lote: 'Detalle de lote',
      'asistente-ia': 'Asistente IA',
      usuarios: 'Equipo'
    };

    this.breadcrumbItems = [{ label: 'Inicio', route: '/dashboard' }];

    let rutaAcumulada = '';
    segmentos.forEach((segmento, index) => {
      rutaAcumulada += `/${segmento}`;
      this.breadcrumbItems.push({
        label: nombresRutas[segmento] ?? this.formatearNombre(segmento),
        route: index < segmentos.length - 1 ? rutaAcumulada : undefined
      });
    });
  }

  private formatearNombre(texto: string): string {
    return decodeURIComponent(texto)
      .replace(/-/g, ' ')
      .replace(/\b\w/g, letra => letra.toUpperCase());
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();
  }
}
