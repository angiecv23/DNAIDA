import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { BreadcrumbComponent, BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [BreadcrumbComponent],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})
export class Topbar implements OnInit, OnDestroy {

  fechaActual = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  nombreTienda = "D'Naida";
  nombreUsuario = 'Administrador';
  estadoCaja = 'Caja abierta';

  breadcrumbItems: BreadcrumbItem[] = [];

  private routerSubscription?: Subscription;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.actualizarBreadcrumb();

    this.routerSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.actualizarBreadcrumb();
      });
  }

  actualizarBreadcrumb(): void {
    const ruta = this.router.url.split('?')[0].split('#')[0];
    const segmentos = ruta.split('/').filter(Boolean);

    const nombresRutas: Record<string, string> = {
      dashboard: 'Dashboard',
      ventas: 'Ventas',
      cambios: 'Cambios',
      inventario: 'Inventario',
      caja: 'Caja',
      'pedidos-provinciales': 'Pedidos a provincia',
      compras: 'Compras y cotizaciones',
      costos: 'Costos y precios',
      reportes: 'Reportes',
      produccion: 'Producción y taller'
    };

    this.breadcrumbItems = [
      { label: 'Inicio', route: '/dashboard' }
    ];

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
