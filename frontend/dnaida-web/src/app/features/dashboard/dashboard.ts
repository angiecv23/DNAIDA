
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Table, TableColumn } from '../../shared/components/table/table';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    PageHeader,
    Table
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {

  fechaActual = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  ventasDelDia = 'S/ 486.00';
  efectivo = 'S/ 286.00';
  yape = 'S/ 200.00';
  productosStockBajo = 3;

  columnasVentas: TableColumn[] = [
    { key: 'comprobante', label: 'BOLETA' },
    { key: 'hora', label: 'HORA' },
    { key: 'pago', label: 'PAGO' },
    { key: 'total', label: 'TOTAL' },
    { key: 'estado', label: 'ESTADO' }
  ];

  ultimasVentas = [
    {
      comprobante: 'B001-00128',
      hora: '10:32',
      pago: 'Yape',
      total: 'S/ 128.00',
      estado: 'Emitida'
    },
    {
      comprobante: 'B001-00127',
      hora: '10:05',
      pago: 'Efectivo',
      total: 'S/ 65.00',
      estado: 'Emitida'
    },
    {
      comprobante: 'B001-00126',
      hora: '09:48',
      pago: 'Efectivo',
      total: 'S/ 45.00',
      estado: 'Emitida'
    },
    {
      comprobante: 'B001-00125',
      hora: '09:22',
      pago: 'Yape',
      total: 'S/ 72.00',
      estado: 'Emitida'
    }
  ];

  productosBajoStock = [
    {
      nombre: 'Conjunto osito',
      detalle: '12 meses · Beige · 3 uds.'
    },
    {
      nombre: 'Polo arcoíris',
      detalle: 'Talla 4 · Rosa · 2 uds.'
    },
    {
      nombre: 'Pijama estrellas',
      detalle: 'Talla 2 · Celeste · 1 ud.'
    }
  ];

  volverAtras(): void {
    window.history.back();
  }
}
