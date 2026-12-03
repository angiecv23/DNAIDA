import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { MovimientoKardex } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-kardex-producto',
  standalone: true,
  imports: [RouterLink, PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">INVENTARIO / KÁRDEX</p>
        <app-page-header
          title="Kárdex de producto"
          [description]="producto().nombre + ' · ' + producto().codigo + ' · ' + producto().tallaPorDefecto + ' · ' + producto().colorPorDefecto"
          [showDivider]="false">
          <a routerLink="/inventario" class="dna-btn dna-btn-secondary">← Atrás</a>
          <a [routerLink]="['/productos/editar', producto().codigo]" class="dna-btn dna-btn-secondary">
            Editar producto
          </a>
        </app-page-header>
      </div>

      <section class="dna-kpi-grid-3">
        <article class="dna-kpi-card">
          <span class="kpi-label">Saldo actual</span>
          <strong class="kpi-value">{{ producto().stock }} piezas</strong>
        </article>
        <article class="dna-kpi-card">
          <span class="kpi-label">Entradas del mes</span>
          <strong class="kpi-value">+{{ entradasMes() }}</strong>
        </article>
        <article class="dna-kpi-card">
          <span class="kpi-label">Salidas del mes</span>
          <strong class="kpi-value">−{{ salidasMes() }}</strong>
        </article>
      </section>

      <article class="dna-card">
        <h2>Movimientos · Noviembre 2026</h2>

        <div class="dna-table-wrap">
          <table>
            <thead>
              <tr>
                <th>FECHA</th>
                <th>MOVIMIENTO</th>
                <th>CANTIDAD</th>
                <th>SALDO</th>
                <th>MOTIVO</th>
              </tr>
            </thead>
            <tbody>
              @for (mov of movimientos(); track mov.id) {
                <tr>
                  <td><strong>{{ mov.fecha }}</strong></td>
                  <td>
                    <app-badge [variant]="badgeParaMovimiento(mov.tipo)">
                      {{ mov.tipo }}
                    </app-badge>
                  </td>
                  <td>{{ mov.cantidadTexto }}</td>
                  <td>{{ mov.saldo }}</td>
                  <td>{{ mov.motivo }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="dna-muted">No hay movimientos registrados para este producto.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <p class="dna-muted">
          El saldo se calcula después de cada movimiento. Cambio: ingreso de la prenda devuelta. · Datos de ejemplo · Más reciente primero
        </p>
      </article>
    </div>
  `
})
export class KardexProducto {
  private route = inject(ActivatedRoute);
  private store = inject(DnaidaStoreService);

  readonly producto = computed(() => {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    return this.store.productos().find(p => p.codigo === codigo) ?? this.store.productos()[0];
  });

  readonly movimientos = computed(() =>
    this.store.kardex().filter(m => m.productoCodigo === this.producto().codigo)
  );

  readonly entradasMes = computed(() =>
    this.movimientos()
      .filter(m => m.tipo === 'Entrada' || m.tipo === 'Cambio')
      .reduce((acc, m) => acc + Math.abs(parseInt(m.cantidadTexto.replace(/[^\d-]/g, ''), 10) || 0), 0)
  );

  readonly salidasMes = computed(() =>
    this.movimientos()
      .filter(m => m.tipo === 'Salida')
      .reduce((acc, m) => acc + Math.abs(parseInt(m.cantidadTexto.replace(/[^\d-]/g, ''), 10) || 0), 0)
  );

  badgeParaMovimiento(tipo: MovimientoKardex['tipo']): 'purple' | 'warning' | 'success' | 'neutral' {
    switch (tipo) {
      case 'Cambio': return 'purple';
      case 'Salida': return 'warning';
      case 'Entrada': return 'success';
      default: return 'neutral';
    }
  }
}
