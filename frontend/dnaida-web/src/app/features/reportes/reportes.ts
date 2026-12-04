import { Component, computed, inject, signal } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { ToastService } from '../../core/services/toast.service';

interface DatoDiario {
  dia: string;
  fechaClave: string;
  ventas: number;
  compras: number;
}

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [PageHeader],
  templateUrl: './reportes.html',
  styleUrl: './reportes.scss'
})
export class Reportes {
  readonly store = inject(DnaidaStoreService);
  private toast = inject(ToastService);

  exportado = signal(false);

  private normalizarFecha(fechaTexto: string): string {
    const partes = (fechaTexto || '').split('/').map(p => p.trim());
    if (partes.length === 3) {
      return `${Number(partes[0])}/${Number(partes[1])}/${partes[2]}`;
    }
    return fechaTexto;
  }

  readonly rangoFechasTexto = computed(() => {
    const hoy = new Date();
    const inicio = new Date(hoy);
    inicio.setDate(hoy.getDate() - 6);
    const fmt = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
    return `${fmt.format(inicio)} – ${fmt.format(hoy)} · Comparativo diario`;
  });

  readonly datosSemana = computed<DatoDiario[]>(() => {
    const hoy = new Date();
    const boletas = this.store.boletas();
    const compras = this.store.compras();
    const dias: DatoDiario[] = [];

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(hoy);
      d.setDate(hoy.getDate() - offset);
      const fechaClave = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
      const etiqueta = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

      const ventasDia = boletas
        .filter(b => this.normalizarFecha(b.fecha) === fechaClave)
        .reduce((s, b) => s + b.total, 0);

      const comprasDia = compras
        .filter(c => this.normalizarFecha(c.fecha) === fechaClave)
        .reduce((s, c) => s + c.total, 0);

      dias.push({
        dia: etiqueta,
        fechaClave,
        ventas: ventasDia,
        compras: comprasDia
      });
    }
    return dias;
  });

  readonly ventasTotales = computed(() =>
    this.store.boletas().reduce((s, b) => s + b.total, 0)
  );

  readonly comprasTotales = computed(() =>
    this.store.compras().reduce((s, c) => s + c.total, 0)
  );

  readonly utilidadEstimada = computed(() => {
    const costosMap = new Map(this.store.costosPrecios().map(c => [c.codigo, c]));
    let costoTotal = 0;
    for (const b of this.store.boletas()) {
      for (const item of b.items) {
        const c = costosMap.get(item.codigo);
        const costoUnit = c ? c.tela + c.hilo + c.taller + c.otros : item.precioUnitario * 0.55;
        costoTotal += costoUnit * item.cantidad;
      }
    }
    return Math.max(0, this.ventasTotales() - costoTotal);
  });

  readonly escalaMaxima = computed(() => {
    const maxVal = Math.max(
      ...this.datosSemana().flatMap(d => [d.ventas, d.compras]),
      100
    );
    return Math.ceil(maxVal / 100) * 100;
  });

  readonly porCobrarAgencias = computed(() =>
    this.store
      .pedidosProvincia()
      .filter(p => p.formaPago === 'Contra entrega' && p.estado !== 'Depositado')
  );

  readonly montoPorCobrar = computed(() =>
    this.porCobrarAgencias().reduce((s, p) => s + p.totalConEnvio, 0)
  );

  alturaPx(valor: number): number {
    if (valor <= 0) return 4;
    return Math.max(10, Math.round((valor / this.escalaMaxima()) * 210));
  }

  exportarExcel(): void {
    const filas: string[][] = [
      ['Resumen DNaida', 'Monto (S/)'],
      ['Ventas registradas', this.ventasTotales().toFixed(2)],
      ['Compras registradas', this.comprasTotales().toFixed(2)],
      ['Utilidad bruta estimada', this.utilidadEstimada().toFixed(2)],
      ['Por cobrar en agencias', this.montoPorCobrar().toFixed(2)],
      [],
      ['Día', 'Ventas (S/)', 'Compras (S/)'],
      ...this.datosSemana().map(d => [d.dia, d.ventas.toFixed(2), d.compras.toFixed(2)])
    ];

    const csv = '\uFEFF' + filas.map(f => f.join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-dnaida-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.exportado.set(true);
    this.toast.exito('Reporte descargado en formato CSV compatible con Excel.');
  }
}
