import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import {
  LucideHouse,
  LucideShoppingCart,
  LucideRefreshCcw,
  LucidePackage,
  LucideWallet,
  LucideTruck,
  LucideShoppingBag,
  LucideTags,
  LucideChartNoAxesCombined,
  LucideSparkles,
  LucideSettings,
  LucideLogOut,
  LucideChevronLeft,
  LucideChevronRight
} from '@lucide/angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideHouse,
    LucideShoppingCart,
    LucideRefreshCcw,
    LucidePackage,
    LucideWallet,
    LucideTruck,
    LucideShoppingBag,
    LucideTags,
    LucideChartNoAxesCombined,
    LucideSparkles,
    LucideSettings,
    LucideLogOut,
    LucideChevronLeft,
    LucideChevronRight
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {

  menuItems = [
    { label: 'Inicio', route: '/inicio', icon: 'house' },
    { label: 'Ventas', route: '/ventas', icon: 'shopping-cart' },
    { label: 'Cambios', route: '/cambios', icon: 'refresh-ccw' },
    { label: 'Inventario', route: '/inventario', icon: 'package' },
    { label: 'Caja', route: '/caja', icon: 'wallet' },
    { label: 'Pedidos a provincia', route: '/pedidos-provincia', icon: 'truck' },
    { label: 'Compras y cotizaciones', route: '/compras', icon: 'shopping-bag' },
    { label: 'Costos y precios', route: '/costos-precios', icon: 'tags' },
    { label: 'Reportes', route: '/reportes', icon: 'chart-no-axes-combined' },
    { label: 'Producción y taller', route: '/produccion', icon: 'settings' },
    { label: 'Asistente IA', route: '/asistente-ia', icon: 'sparkles' }
  ];

  cerrarSesion(): void {
    console.log('Solicitud de cierre de sesión');
  }

  collapsed = false;
  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }
}
