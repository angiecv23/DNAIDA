import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-apertura-caja',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">CAJA / APERTURA DEL DÍA</p>
        <app-page-header
          title="Empecemos el día con la caja clara."
          [description]="'Turno de ' + store.usuarioActual() + ' · Cuenta el sencillo con el que abres.'"
          [showDivider]="false">
          <a routerLink="/caja" class="dna-btn dna-btn-secondary">← Volver a Caja</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <article class="dna-card">
          <h2>1. Cuenta el efectivo inicial</h2>

          <div class="dna-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DENOMINACIÓN</th>
                  <th>CANTIDAD</th>
                  <th>SUBTOTAL</th>
                </tr>
              </thead>
              <tbody>
                @for (den of store.denominacionesIniciales(); track den.id) {
                  <tr>
                    <td><strong>{{ den.etiqueta }}</strong></td>
                    <td>
                      <div class="dna-field" style="max-width: 120px;">
                        <input
                          type="number"
                          min="0"
                          [ngModel]="den.cantidad"
                          (ngModelChange)="actualizarCantidad(den.id, $event)"
                        />
                      </div>
                    </td>
                    <td>S/ {{ (den.valor * den.cantidad).toFixed(2) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <p class="dna-muted">Solo efectivo. Yape empieza en S/ 0.00 cada día.</p>
        </article>

        <aside class="dna-card">
          <h2>2. Confirma la apertura</h2>

          <div class="dna-summary-box">
            <span class="dna-muted">Monto de apertura</span>
            <strong style="font-size: 30px;">S/ {{ totalContado().toFixed(2) }}</strong>
          </div>

          <div class="dna-line">
            <span>Dejado en el cierre anterior</span>
            <span>S/ {{ store.cierreAnterior().toFixed(2) }}</span>
          </div>

          <div class="dna-line" [style.color]="diferencia() === 0 ? 'var(--color-success)' : 'var(--color-danger)'">
            <strong>Diferencia</strong>
            <strong>S/ {{ diferencia().toFixed(2) }}</strong>
          </div>

          <div class="dna-field">
            <label for="ap-obs">Observación (opcional)</label>
            <input
              id="ap-obs"
              type="text"
              [ngModel]="observacion()"
              (ngModelChange)="observacion.set($event)"
              placeholder="Ej. faltaba sencillo de S/ 1"
            />
          </div>

          <button type="button" class="dna-btn dna-btn-primary dna-btn-full" (click)="abrirCaja()">
            Abrir caja
          </button>

          <p class="dna-muted">
            Sin caja abierta no se pueden registrar ventas ni egresos. Este monto se suma al efectivo esperado del cierre.
          </p>
        </aside>
      </section>
    </div>
  `
})
export class AperturaCaja {
  readonly store = inject(DnaidaStoreService);
  private router = inject(Router);

  observacion = signal(this.store.observacionApertura());

  readonly totalContado = computed(() =>
    this.store.denominacionesIniciales().reduce((s, d) => s + d.valor * d.cantidad, 0)
  );

  readonly diferencia = computed(
    () => this.totalContado() - this.store.cierreAnterior()
  );

  actualizarCantidad(id: string, valor: number): void {
    const cant = Math.max(0, Number(valor) || 0);
    this.store.denominacionesIniciales.update(list =>
      list.map(d => (d.id === id ? { ...d, cantidad: cant } : d))
    );
  }

  abrirCaja(): void {
    this.store.montoApertura.set(this.totalContado());
    this.store.observacionApertura.set(this.observacion());
    this.store.cajaAbierta.set(true);
    this.router.navigate(['/caja']);
  }
}
