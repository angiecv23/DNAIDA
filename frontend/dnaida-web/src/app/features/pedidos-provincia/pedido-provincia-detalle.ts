import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { EstadoPedidoProvincia } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-pedido-provincia-detalle',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">PROVINCIA / {{ pedido().id }}</p>
        <app-page-header
          [title]="'Pedido ' + pedido().id + ' · ' + pedido().clienteNombre"
          [description]="pedido().destino + ' · ' + pedido().piezasTotal + ' piezas · Creado el ' + pedido().fechaCreacion"
          [showDivider]="false">
          <a [routerLink]="['/pedidos-provinciales/editar', pedido().id]" class="dna-btn dna-btn-secondary">Editar pedido</a>
          <a routerLink="/pedidos-provinciales" class="dna-btn dna-btn-secondary">← Atrás</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <div class="dna-col-stack">
          <article class="dna-card">
            <div class="dna-columns-equal">
              <div>
                <p class="dna-overline">CLIENTE</p>
                <strong>{{ pedido().clienteNombre }} · {{ pedido().clienteTelefono }}</strong>
                <p class="dna-muted">{{ pedido().negocio || 'Cliente directo' }} · {{ pedido().destino }}</p>
              </div>
              <div>
                <p class="dna-overline">ARTÍCULO Y COLORES</p>
                <strong>{{ pedido().articulo }} · {{ pedido().piezasRosa }} rosa + {{ pedido().piezasCeleste }} celeste</strong>
                <p class="dna-muted">{{ pedido().taller }} · Responsable: {{ pedido().responsable }}</p>
              </div>
            </div>
          </article>

          <article class="dna-card">
            <h2>Seguimiento del pedido</h2>
            @for (paso of pedido().seguimiento; track $index) {
              <div class="timeline-row">
                <app-badge [variant]="badgeEstado(paso.estado)">{{ paso.estado }}</app-badge>
                <span>{{ paso.fecha }} · {{ paso.detalle }}</span>
              </div>
            }
          </article>

          <article class="dna-card">
            <h2>Documentos del abordaje</h2>
            <div class="dna-columns-equal">
              <div class="upload-card">
                <strong>Foto del abordaje</strong>
                <span class="dna-muted">{{ fotoAbordaje() || pedido().fotoAbordaje || 'Aún no adjuntada' }}</span>
                <label class="dna-btn dna-btn-secondary dna-btn-sm dna-btn-full">
                  {{ fotoAbordaje() || pedido().fotoAbordaje ? 'Reemplazar' : 'Subir foto' }}
                  <input type="file" accept="image/*" hidden (change)="subirFoto($event, 'abordaje')" />
                </label>
              </div>
              <div class="upload-card">
                <strong>Foto del ticket</strong>
                <span class="dna-muted">{{ fotoTicket() || pedido().fotoTicket || 'Aún no adjuntada' }}</span>
                <label class="dna-btn dna-btn-primary dna-btn-sm dna-btn-full">
                  Subir foto del ticket
                  <input type="file" accept="image/*" hidden (change)="subirFoto($event, 'ticket')" />
                </label>
              </div>
            </div>
          </article>
        </div>

        <aside class="dna-col-stack">
          <article class="dna-card dna-card-accent">
            <h2>Actualizar estado</h2>

            <div class="dna-field">
              <label for="det-est">Nuevo estado</label>
              <select id="det-est" [ngModel]="nuevoEstado()" (ngModelChange)="nuevoEstado.set($event)">
                <option value="Cotizado">Cotizado</option>
                <option value="Autorizado">Autorizado</option>
                <option value="Pagado">Pagado</option>
                <option value="Enviado">Enviado</option>
                <option value="Entregado">Entregado</option>
                <option value="Depositado">Depositado</option>
              </select>
            </div>

            <div class="dna-field">
              <label for="det-fecha">Fecha y hora</label>
              <input id="det-fecha" type="text" [ngModel]="fechaCambio()" (ngModelChange)="fechaCambio.set($event)" />
            </div>

            <div class="dna-field">
              <label for="det-monto">Monto cobrado por la agencia (S/)</label>
              <input id="det-monto" type="number" [ngModel]="montoCobrado()" (ngModelChange)="montoCobrado.set(+$event)" />
            </div>

            <div class="dna-field">
              <label for="det-obs">Observación</label>
              <input id="det-obs" type="text" [ngModel]="observacion()" (ngModelChange)="observacion.set($event)" />
            </div>

            @if (actualizado()) {
              <div class="dna-feedback">Estado actualizado en el seguimiento.</div>
            }

            <button type="button" class="dna-btn dna-btn-primary dna-btn-full" (click)="guardarEstado()">
              Guardar estado
            </button>
            <p class="dna-muted">Cada cambio de estado queda en el seguimiento con su fecha.</p>
          </article>

          <article class="dna-card">
            <h2>Resumen del pedido</h2>
            <div class="dna-line">
              <span>{{ pedido().piezasTotal }} × S/ {{ pedido().precioPorPieza.toFixed(2) }}</span>
              <span>S/ {{ (pedido().piezasTotal * pedido().precioPorPieza).toFixed(2) }}</span>
            </div>
            <div class="dna-line">
              <span>Pasaje</span>
              <span>S/ {{ pedido().pasaje.toFixed(2) }}</span>
            </div>
            <div class="dna-line">
              <strong>Total con envío</strong>
              <strong>S/ {{ pedido().totalConEnvio.toFixed(2) }}</strong>
            </div>
            <div class="dna-line">
              <span>Forma de pago</span>
              <app-badge variant="pink">{{ pedido().formaPago }}</app-badge>
            </div>
            <div class="dna-line" style="color: var(--color-danger);">
              <strong>Pendiente de cobro</strong>
              <strong>S/ {{ Math.max(0, pedido().totalConEnvio - pedido().adelanto).toFixed(2) }}</strong>
            </div>
            <p class="dna-muted">
              Agencia: {{ pedido().agencia }} · Destino: {{ pedido().destino }} · {{ pedido().modalidad }}
            </p>
          </article>
        </aside>
      </section>
    </div>
  `,
  styles: [`
    .timeline-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid var(--color-soft-bg);
    }
    .upload-card {
      border: 1.5px dashed var(--color-border-input);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
  `]
})
export class PedidoProvinciaDetalle {
  private route = inject(ActivatedRoute);
  private store = inject(DnaidaStoreService);
  protected readonly Math = Math;

  readonly pedido = computed(() => {
    const id = this.route.snapshot.paramMap.get('id');
    return this.store.pedidosProvincia().find(p => p.id === id) ?? this.store.pedidosProvincia()[0];
  });

  nuevoEstado = signal<EstadoPedidoProvincia>('Entregado');
  fechaCambio = signal('18/11/2026 · 15:30');
  montoCobrado = signal(4460);
  observacion = signal('Cliente confirmó recojo en agencia');
  fotoAbordaje = signal('');
  fotoTicket = signal('');
  actualizado = signal(false);

  badgeEstado(estado: EstadoPedidoProvincia): 'info' | 'purple' | 'success' | 'warning' | 'teal' | 'neutral' {
    switch (estado) {
      case 'Cotizado': return 'info';
      case 'Autorizado': return 'purple';
      case 'Pagado':
      case 'Depositado': return 'success';
      case 'Enviado': return 'warning';
      case 'Entregado': return 'teal';
      default: return 'neutral';
    }
  }

  subirFoto(event: Event, tipo: 'abordaje' | 'ticket'): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (tipo === 'abordaje') this.fotoAbordaje.set(file.name);
    else this.fotoTicket.set(file.name);
  }

  guardarEstado(): void {
    this.store.actualizarEstadoPedido(
      this.pedido().id,
      this.nuevoEstado(),
      this.fechaCambio(),
      this.observacion()
    );
    this.actualizado.set(true);
  }
}
