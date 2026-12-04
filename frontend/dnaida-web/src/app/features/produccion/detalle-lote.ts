import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { ToastService } from '../../core/services/toast.service';
import { EstadoLote } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-detalle-lote',
  standalone: true,
  imports: [RouterLink, PageHeader, Badge],
  template: `
    <div class="dna-page">
      @if (lote(); as l) {
        <div>
          <p class="dna-overline">PRODUCCIÓN / LOTE {{ l.codigo }}</p>
          <app-page-header
            [title]="l.codigo + ' · ' + l.producto"
            [description]="l.taller + ' · Responsable: ' + l.responsable"
            [showDivider]="false">
            <a routerLink="/produccion" class="dna-btn dna-btn-secondary">← Volver a Producción</a>
          </app-page-header>
        </div>

        <section class="dna-kpi-grid-3">
          <article class="dna-kpi-card">
            <span class="kpi-label">Cantidad del lote</span>
            <strong class="kpi-value">{{ l.piezas }} piezas</strong>
          </article>
          <article class="dna-kpi-card">
            <span class="kpi-label">Entrega prevista</span>
            <strong class="kpi-value">{{ l.entregaPrevista }}</strong>
          </article>
          <article class="dna-kpi-card">
            <span class="kpi-label">Estado actual</span>
            <div style="margin-top: 6px;">
              <app-badge [variant]="l.estado === 'Recibido' ? 'teal' : l.estado === 'En confección' ? 'warning' : 'info'">
                {{ l.estado }}
              </app-badge>
            </div>
          </article>
        </section>

        <article class="dna-card">
          <h2>Detalle del seguimiento en taller</h2>
          <p>{{ l.observacion || 'Seguimiento activo con taller asignado.' }}</p>
          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            @if (l.estado === 'Corte' || l.estado === 'En confección') {
              <button type="button" class="dna-btn dna-btn-secondary" (click)="avanzar(l.codigo, l.estado)">
                {{ l.estado === 'Corte' ? 'Pasar a En confección' : 'Pasar a Acabado' }}
              </button>
            }
            @if (l.estado !== 'Recibido') {
              <button type="button" class="dna-btn dna-btn-primary" (click)="recibirCompleto(l.codigo, l.piezas)">
                Recibir lote completo (+{{ l.piezas }} uds.)
              </button>
            }
            <a [routerLink]="['/inventario/kardex', l.productoCodigo]" class="dna-btn dna-btn-secondary">
              Ver Kárdex del producto
            </a>
          </div>
        </article>
      } @else {
        <article class="dna-card">
          <h2>Lote no encontrado</h2>
          <p class="dna-muted">El lote solicitado no está disponible.</p>
          <a routerLink="/produccion" class="dna-btn dna-btn-primary" style="align-self: flex-start;">
            Volver a Producción
          </a>
        </article>
      }
    </div>
  `
})
export class DetalleLote {
  private route = inject(ActivatedRoute);
  private store = inject(DnaidaStoreService);
  private toast = inject(ToastService);

  readonly lote = computed(() => {
    const codigo = this.route.snapshot.paramMap.get('codigo');
    return this.store.lotes().find(l => l.codigo === codigo) ?? this.store.lotes()[0] ?? null;
  });

  avanzar(codigo: string, estado: EstadoLote): void {
    const next: EstadoLote = estado === 'Corte' ? 'En confección' : 'Acabado';
    this.store.actualizarEstadoLote(codigo, next);
    this.toast.exito(`Lote ${codigo} actualizado a ${next}.`);
  }

  recibirCompleto(codigo: string, piezas: number): void {
    this.store.recibirLote(codigo, piezas, new Date().toLocaleDateString('es-PE'), 0);
    this.toast.exito(`Lote ${codigo} recibido: +${piezas} piezas agregadas al inventario.`);
  }
}
