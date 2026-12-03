import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-detalle-lote',
  standalone: true,
  imports: [RouterLink, PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">PRODUCCIÓN / LOTE {{ lote().codigo }}</p>
        <app-page-header
          [title]="lote().codigo + ' · ' + lote().producto"
          [description]="lote().taller + ' · Responsable: ' + lote().responsable"
          [showDivider]="false">
          <a routerLink="/produccion" class="dna-btn dna-btn-secondary">← Volver a Producción</a>
        </app-page-header>
      </div>

      <section class="dna-kpi-grid-3">
        <article class="dna-kpi-card">
          <span class="kpi-label">Cantidad del lote</span>
          <strong class="kpi-value">{{ lote().piezas }} piezas</strong>
        </article>
        <article class="dna-kpi-card">
          <span class="kpi-label">Entrega prevista</span>
          <strong class="kpi-value">{{ lote().entregaPrevista }}</strong>
        </article>
        <article class="dna-kpi-card">
          <span class="kpi-label">Estado actual</span>
          <div style="margin-top: 6px;">
            <app-badge [variant]="lote().estado === 'Recibido' ? 'teal' : lote().estado === 'En confección' ? 'warning' : 'info'">
              {{ lote().estado }}
            </app-badge>
          </div>
        </article>
      </section>

      <article class="dna-card">
        <h2>Detalle del seguimiento en taller</h2>
        <p>{{ lote().observacion || 'Seguimiento activo con taller asignado.' }}</p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <a [routerLink]="['/inventario/kardex', lote().productoCodigo]" class="dna-btn dna-btn-primary">
            Ver Kárdex del producto
          </a>
          <a routerLink="/produccion" class="dna-btn dna-btn-secondary">
            Ir a recepción de lotes
          </a>
        </div>
      </article>
    </div>
  `
})
export class DetalleLote {
  private route = inject(ActivatedRoute);
  private store = inject(DnaidaStoreService);

  readonly lote = computed(() => {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    return this.store.lotes().find(l => l.codigo === codigo) ?? this.store.lotes()[0];
  });
}
