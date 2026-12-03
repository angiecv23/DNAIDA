import { Component, computed, inject, signal } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

interface DatoDiario {
  dia: string;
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

  exportado = signal(false);

  readonly datosSemana: DatoDiario[] = [
    { dia: '10/11', ventas: 440, compras: 315 },
    { dia: '11/11', ventas: 400, compras: 0 },
    { dia: '12/11', ventas: 530, compras: 1000 },
    { dia: '13/11', ventas: 640, compras: 260 },
    { dia: '14/11', ventas: 490, compras: 0 },
    { dia: '15/11', ventas: 615, compras: 1200 },
    { dia: '16/11', ventas: 531, compras: 110 }
  ];

  readonly escalaMaxima = 1200;

  readonly porCobrarAgencias = computed(() =>
    this.store
      .pedidosProvincia()
      .filter(p => p.formaPago === 'Contra entrega' && p.estado !== 'Depositado')
  );

  readonly montoPorCobrar = computed(() =>
    this.porCobrarAgencias().reduce((s, p) => s + p.totalConEnvio, 0)
  );

  alturaPx(valor: number): number {
    if (valor <= 0) return 2;
    return Math.max(8, Math.round((valor / this.escalaMaxima) * 210));
  }

  exportarExcel(): void {
    const filas = [
      ['Día', 'Ventas (S/)', 'Compras (S/)'],
      ...this.datosSemana.map(d => [d.dia, d.ventas.toFixed(2), d.compras.toFixed(2)])
    ];
    const csv = filas.map(f => f.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reporte-dnaida-semanal.csv';
    link.click();
    URL.revokeObjectURL(url);
    this.exportado.set(true);
  }
}
