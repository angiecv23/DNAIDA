import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-historial-ventas',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">VENTAS / HISTORIAL</p>
        <app-page-header
          title="Historial de ventas"
          description="Consulta todas las boletas emitidas, filtra por método de pago y revisa cada comprobante."
          [showDivider]="false">
          <a routerLink="/dashboard" class="dna-btn dna-btn-secondary">← Atrás</a>
          <a routerLink="/ventas" class="dna-btn dna-btn-primary">+ Nueva venta</a>
        </app-page-header>
      </div>

      <section class="dna-kpi-grid-3">
        <article class="dna-kpi-card">
          <span class="kpi-label">Boletas registradas</span>
          <strong class="kpi-value">{{ filtradas().length }}</strong>
          <small class="kpi-hint">Comprobantes emitidos</small>
        </article>
        <article class="dna-kpi-card">
          <span class="kpi-label">Total facturado</span>
          <strong class="kpi-value">S/ {{ totalFiltrado().toFixed(2) }}</strong>
          <small class="kpi-hint">Suma del filtro actual</small>
        </article>
        <article class="dna-kpi-card">
          <span class="kpi-label">Prendas vendidas</span>
          <strong class="kpi-value">{{ piezasFiltradas() }} uds.</strong>
          <small class="kpi-hint">Unidades entregadas</small>
        </article>
      </section>

      <article class="dna-card">
        <div class="dna-form-row">
          <div class="dna-field">
            <label for="hist-buscar">Buscar boleta o prenda</label>
            <input
              id="hist-buscar"
              type="text"
              [ngModel]="busqueda()"
              (ngModelChange)="busqueda.set($event)"
              placeholder="Ej. B001-00128 o Body de algodón"
            />
          </div>
          <div class="dna-field">
            <label for="hist-pago">Método de pago</label>
            <select id="hist-pago" [ngModel]="metodoFiltro()" (ngModelChange)="metodoFiltro.set($event)">
              <option value="Todos">Todos los métodos</option>
              <option value="Efectivo">Efectivo</option>
              <option value="Yape">Yape</option>
            </select>
          </div>
        </div>

        <div class="dna-table-wrap">
          <table>
            <thead>
              <tr>
                <th>BOLETA</th>
                <th>FECHA Y HORA</th>
                <th>NIVEL</th>
                <th>PAGO</th>
                <th>PRENDAS</th>
                <th>TOTAL</th>
                <th>ESTADO</th>
                <th>ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              @for (b of filtradas(); track b.numero) {
                <tr>
                  <td><strong>{{ b.numero }}</strong></td>
                  <td>{{ b.fecha }} · {{ b.hora }}</td>
                  <td>{{ b.nivel }}</td>
                  <td>
                    <app-badge [variant]="b.metodoPago === 'Yape' ? 'purple' : 'success'">
                      {{ b.metodoPago }}
                    </app-badge>
                  </td>
                  <td>{{ b.piezas }}</td>
                  <td><strong>S/ {{ b.total.toFixed(2) }}</strong></td>
                  <td>
                    <app-badge [variant]="b.estado === 'Emitida' ? 'success' : 'info'">
                      {{ b.estado }}
                    </app-badge>
                  </td>
                  <td>
                    <a [routerLink]="['/ventas/boleta', b.numero]" class="dna-btn dna-btn-secondary dna-btn-sm">
                      Ver boleta
                    </a>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="dna-muted">No se encontraron boletas con ese filtro.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>
    </div>
  `
})
export class HistorialVentas {
  private store = inject(DnaidaStoreService);

  busqueda = signal('');
  metodoFiltro = signal('Todos');

  readonly filtradas = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const pago = this.metodoFiltro();
    return this.store.boletas().filter(b => {
      const matchPago = pago === 'Todos' || b.metodoPago === pago;
      const matchTexto =
        !q ||
        b.numero.toLowerCase().includes(q) ||
        b.items.some(i => i.nombre.toLowerCase().includes(q));
      return matchPago && matchTexto;
    });
  });

  readonly totalFiltrado = computed(() =>
    this.filtradas().reduce((s, b) => s + b.total, 0)
  );

  readonly piezasFiltradas = computed(() =>
    this.filtradas().reduce((s, b) => s + b.piezas, 0)
  );
}
