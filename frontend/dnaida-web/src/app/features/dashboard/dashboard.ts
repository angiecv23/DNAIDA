import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideShoppingBag, LucideTruck, LucideAlertTriangle } from '@lucide/angular';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Table, TableColumn } from '../../shared/components/table/table';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

interface ResumenTarjeta {
  id: string;
  etiqueta: string;
  valor: string;
  detalle: string;
  route: string;
  tono?: 'success' | 'danger' | 'neutral';
}

interface AccionRapida {
  label: string;
  route: string;
  primary?: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, PageHeader, Table, LucideShoppingBag, LucideTruck, LucideAlertTriangle],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  readonly store = inject(DnaidaStoreService);

  readonly fechaActual = (() => {
    const raw = new Intl.DateTimeFormat('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(new Date());
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  })();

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
    const totalVentas = this.store.boletas().length;

    return [
      {
        id: 'ventas',
        etiqueta: 'Ventas registradas',
        valor: `S/ ${ventasHoy}`,
        detalle: `${totalVentas} comprobantes emitidos`,
        route: '/ventas/historial',
        tono: 'success'
      },
      {
        id: 'provincia',
        etiqueta: 'Pedidos a provincia en curso',
        valor: `${enCurso.length} pedidos`,
        detalle: `${enviados} enviado · ${porCobrar} por cobrar en agencia`,
        route: '/pedidos-provinciales',
        tono: 'neutral'
      },
      {
        id: 'stock',
        etiqueta: 'Stock bajo',
        valor: `${stockBajo} productos`,
        detalle: stockBajo > 0 ? 'Requieren reposición pronto' : 'Todo el inventario está saludable',
        route: '/inventario',
        tono: stockBajo > 0 ? 'danger' : 'success'
      }
    ];
  });

  readonly distribucionPagos = computed(() => {
    const boletas = this.store.boletas();
    const efectivo = boletas.filter(b => b.metodoPago === 'Efectivo').reduce((s, b) => s + b.total, 0);
    const yape = boletas.filter(b => b.metodoPago === 'Yape').reduce((s, b) => s + b.total, 0);
    const total = efectivo + yape;
    const pctEfectivo = total > 0 ? Math.round((efectivo / total) * 100) : 0;
    const pctYape = total > 0 ? 100 - pctEfectivo : 0;
    return {
      efectivo,
      yape,
      total,
      pctEfectivo,
      pctYape
    };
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
