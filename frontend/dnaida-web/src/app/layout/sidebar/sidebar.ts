import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

import {
  LucideHouse,
  LucideShoppingCart,
  LucideRefreshCcw,
  LucidePackage,
  LucideWallet,
  LucideTruck,
  LucideUsers,
  LucideShoppingBag,
  LucideBuilding2,
  LucideTags,
  LucideChartNoAxesCombined,
  LucideSparkles,
  LucideSettings,
  LucideShieldCheck,
  LucideLogOut,
  LucideChevronLeft,
  LucideChevronRight
} from '@lucide/angular';

interface MenuSection {
  titulo: string;
  items: { label: string; route: string; icon: string; soloAdmin?: boolean }[];
}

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
    LucideUsers,
    LucideShoppingBag,
    LucideBuilding2,
    LucideTags,
    LucideChartNoAxesCombined,
    LucideSparkles,
    LucideSettings,
    LucideShieldCheck,
    LucideLogOut,
    LucideChevronLeft,
    LucideChevronRight
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  private router = inject(Router);
  private auth = inject(AuthService);

  readonly menuSections: MenuSection[] = [
    {
      titulo: 'Tienda',
      items: [
        { label: 'Inicio', route: '/dashboard', icon: 'house' },
        { label: 'Ventas', route: '/ventas', icon: 'shopping-cart' },
        { label: 'Cambios', route: '/cambios', icon: 'refresh-ccw' },
        { label: 'Caja', route: '/caja', icon: 'wallet' }
      ]
    },
    {
      titulo: 'Operaciones',
      items: [
        { label: 'Inventario', route: '/inventario', icon: 'package' },
        { label: 'Pedidos a provincia', route: '/pedidos-provinciales', icon: 'truck' },
        { label: 'Producción y taller', route: '/produccion', icon: 'settings' }
      ]
    },
    {
      titulo: 'Gestión',
      items: [
        { label: 'Clientes', route: '/clientes', icon: 'users' },
        { label: 'Compras', route: '/compras', icon: 'shopping-bag' },
        { label: 'Proveedores', route: '/proveedores', icon: 'building-2' },
        { label: 'Costos y precios', route: '/costos', icon: 'tags' },
        { label: 'Reportes', route: '/reportes', icon: 'chart-no-axes-combined' },
        { label: 'Equipo', route: '/usuarios', icon: 'shield-check', soloAdmin: true }
      ]
    },
    {
      titulo: 'Inteligencia',
      items: [{ label: 'Asistente IA', route: '/asistente-ia', icon: 'sparkles' }]
    }
  ];

  get menuItems() {
    return this.menuSections.flatMap(sec =>
      sec.items.filter(item => !item.soloAdmin || this.auth.tieneRol('Administradora'))
    );
  }

  itemsVisibles(section: MenuSection) {
    return section.items.filter(item => !item.soloAdmin || this.auth.tieneRol('Administradora'));
  }

  collapsed = false;

  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }

  cerrarSesion(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
