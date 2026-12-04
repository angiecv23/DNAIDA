import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { TipoEgreso } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-registrar-egreso',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">CAJA / EGRESOS</p>
        <app-page-header
          title="Registrar egreso"
          description="Registra los gastos de tu tienda. Se descuentan en el cierre de caja."
          [showDivider]="false">
          <a routerLink="/caja" class="dna-btn dna-btn-secondary">← Atrás</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <article class="dna-card">
          <div class="dna-field">
            <label>Tipo de egreso</label>
            <div class="type-pills">
              @for (tipo of tipos; track tipo) {
                <button
                  type="button"
                  class="dna-btn pill-btn"
                  [class.dna-btn-primary]="tipoSeleccionado() === tipo"
                  [class.dna-btn-secondary]="tipoSeleccionado() !== tipo"
                  (click)="tipoSeleccionado.set(tipo)">
                  {{ tipo }}
                </button>
              }
            </div>
          </div>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="eg-monto">Monto (S/)</label>
              <input id="eg-monto" type="number" step="0.5" min="0.5" [ngModel]="monto()" (ngModelChange)="monto.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="eg-fecha">Fecha</label>
              <input id="eg-fecha" type="text" [ngModel]="fecha()" (ngModelChange)="fecha.set($event)" />
            </div>
          </div>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="eg-pagado">Pagado con</label>
              <select id="eg-pagado" [ngModel]="pagadoCon()" (ngModelChange)="pagadoCon.set($event)">
                <option value="Efectivo de caja">Efectivo de caja</option>
                <option value="Yape tienda">Yape tienda</option>
              </select>
            </div>
            <div class="dna-field">
              <label for="eg-resp">Responsable</label>
              <input id="eg-resp" type="text" [ngModel]="responsable()" (ngModelChange)="responsable.set($event)" />
            </div>
          </div>

          <div class="dna-field">
            <label for="eg-det">Detalle</label>
            <input
              id="eg-det"
              type="text"
              [ngModel]="detalle()"
              (ngModelChange)="detalle.set($event)"
              placeholder="Ej. Recibo noviembre · Luz del Sur"
            />
          </div>

          <div class="dna-dropzone">
            <span class="dna-muted">
              {{ nombreFoto() ? 'Adjunto: ' + nombreFoto() : 'Foto del recibo o comprobante (opcional)' }}
            </span>
            <label class="dna-btn dna-btn-secondary dna-btn-sm">
              Subir foto
              <input type="file" accept="image/*" hidden (change)="seleccionarFoto($event)" />
            </label>
          </div>
        </article>

        <aside class="dna-card">
          <h2>Resumen</h2>

          <div class="dna-line">
            <span>Tipo</span>
            <strong>{{ tipoSeleccionado() }}</strong>
          </div>
          <div class="dna-line">
            <span>Monto</span>
            <strong>S/ {{ (Number(monto()) || 0).toFixed(2) }}</strong>
          </div>
          <div class="dna-line">
            <span>Sale de</span>
            <strong>{{ pagadoCon() }}</strong>
          </div>

          <p class="dna-muted">
            Efectivo esperado después del egreso: S/ {{ efectivoDespues().toFixed(2) }}
          </p>

          @if (error()) {
            <div class="dna-feedback dna-feedback-error">{{ error() }}</div>
          }

          <button type="button" class="dna-btn dna-btn-primary dna-btn-full" (click)="guardar()">
            Guardar egreso
          </button>
          <a routerLink="/caja" class="dna-btn dna-btn-secondary dna-btn-full">Cancelar</a>
        </aside>
      </section>
    </div>
  `,
  styles: [`
    .type-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill-btn { border-radius: 999px; }
  `]
})
export class RegistrarEgreso {
  readonly store = inject(DnaidaStoreService);
  private router = inject(Router);
  protected readonly Number = Number;

  readonly tipos: TipoEgreso[] = ['Luz', 'Agua', 'Gas', 'Taller', 'Otro'];

  tipoSeleccionado = signal<TipoEgreso>('Luz');
  monto = signal(30);
  fecha = signal(
    `${new Date().toLocaleDateString('es-PE')} · ${new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`
  );
  pagadoCon = signal('Efectivo de caja');
  responsable = signal(this.store.usuarioActual());
  detalle = signal('');
  nombreFoto = signal('');
  error = signal('');

  readonly efectivoDespues = computed(() => {
    const ventasEfectivo = this.store
      .boletas()
      .filter(b => b.metodoPago === 'Efectivo')
      .reduce((acc, b) => acc + b.total, 0);
    const base = this.store.montoApertura() + ventasEfectivo - this.store.egresosHoyTotal();
    return base - (Number(this.monto()) || 0);
  });

  seleccionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.nombreFoto.set(file.name);
  }

  guardar(): void {
    const m = Number(this.monto());
    if (!m || m <= 0 || !this.detalle().trim()) {
      this.error.set('Ingresa un monto válido y el detalle del egreso.');
      return;
    }
    this.error.set('');
    this.store.registrarEgreso({
      concepto: this.tipoSeleccionado(),
      importe: m,
      pagadoCon: this.pagadoCon(),
      responsable: this.responsable().trim() || this.store.usuarioActual(),
      detalle: this.detalle().trim(),
      comprobante: this.nombreFoto() || undefined
    });
    this.router.navigate(['/caja']);
  }
}
