import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Table, TableColumn } from '../../shared/components/table/table';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

interface ResumenTarjeta {
  id: string;
  etiqueta: string;
  valor: string;
  detalle: string;
}

interface AccionRapida {
  label: string;
  route: string;
  primary?: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, PageHeader, Table],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  readonly store = inject(DnaidaStoreService);

  readonly fechaActual = new Intl.DateTimeFormat('es-PE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(new Date());

  readonly columnasVentas: TableColumn[] = [
    { key: 'comprobante', label: 'BOLETA' },
    { key: 'hora', label: 'HORA' },
    { key: 'pago', label: 'PAGO' },
    { key: 'total', label: 'TOTAL' }
  ];

  readonly accionesRapidas: AccionRapida[] = [
    { label: '+ Nueva venta', route: '/ventas', primary: true },
    { label: 'Registrar cambio', route: '/cambios' },
    { label: 'Cerrar caja', route: '/caja' },
    { label: 'Nuevo pedido a provincia', route: '/pedidos-provinciales/nuevo' },
    { label: 'Registrar compra', route: '/compras' },
    { label: 'Registrar egreso', route: '/caja/egreso' }
  ];

  readonly resumenTarjetas = computed<ResumenTarjeta[]>(() => {
    const enCurso = this.store.pedidosEnCurso();
    const enviados = enCurso.filter(p => p.estado === 'Enviado').length;
    const porCobrar = enCurso.filter(p => p.formaPago === 'Contra entrega').length;
    const stockBajo = this.store.productosBajoStock().length;
    const ventasHoy = this.store.ventasHoyTotal().toFixed(2);
    const totalVentas = this.store.boletas().filter(b => b.fecha === '16/11/2026').length + 8;

    return [
      {
        id: 'ventas',
        etiqueta: 'Ventas de hoy',
        valor: `S/ ${ventasHoy}`,
        detalle: `${totalVentas} ventas registradas`
      },
      {
        id: 'provincia',
        etiqueta: 'Pedidos a provincia en curso',
        valor: `${enCurso.length} pedidos`,
        detalle: `${enviados} enviado · ${porCobrar} por cobrar en agencia`
      },
      {
        id: 'stock',
        etiqueta: 'Stock bajo',
        valor: `${stockBajo} productos`,
        detalle: 'Planifica su reposición'
      }
    ];
  });

  readonly ultimasVentas = computed(() =>
    this.store.boletas().slice(0, 5).map(b => ({
      comprobante: b.numero,
      hora: b.hora,
      pago: b.metodoPago,
      total: `S/ ${b.total.toFixed(2)}`
    }))
  );

  readonly productosBajoStock = computed(() =>
    this.store.productosBajoStock().map(p => ({
      codigo: p.codigo,
      nombre: p.nombre,
      detalle: `${p.tallaPorDefecto} · ${p.colorPorDefecto} · ${p.stock} ${p.stock === 1 ? 'ud.' : 'uds.'}`
    }))
  );
}
