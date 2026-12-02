
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {

  menuItems = [
    { label: 'Inicio', route: '/inicio' },
    { label: 'Ventas', route: '/ventas' },
    { label: 'Cambios', route: '/cambios' },
    { label: 'Inventario', route: '/inventario' },
    { label: 'Caja', route: '/caja' },
    { label: 'Pedidos a provincia', route: '/pedidos-provincia' },
    { label: 'Compras', route: '/compras' },
    { label: 'Costos y precios', route: '/costos-precios' },
    { label: 'Reportes', route: '/reportes' },
    { label: 'Producción y taller', route: '/produccion' },
    { label: 'Asistente IA', route: '/asistente-ia' }
  ];

}
