import { Component } from '@angular/core';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [BreadcrumbComponent],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss'
})

export class Topbar {
  fechaActual = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  nombreTienda = "D'Naida";
  nombreUsuario = 'Administrador';
  estadoCaja = 'Caja abierta';
}
