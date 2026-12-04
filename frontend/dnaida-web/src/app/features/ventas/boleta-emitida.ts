import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-boleta-emitida',
  standalone: true,
  imports: [RouterLink, PageHeader],
  template: `
    <div class="dna-page">
      <div class="no-print">
        <p class="dna-overline">VENTAS / BOLETA EMITIDA</p>
        <app-page-header
          title="¡Una venta más, una sonrisa más!"
          [description]="'El pago por ' + boleta().metodoPago + ' quedó registrado. Ya puedes entregar las prendas.'"
          [showDivider]="false">
          <button type="button" class="dna-btn dna-btn-secondary" (click)="volver()">← Atrás</button>
          <a routerLink="/dashboard" class="dna-btn dna-btn-secondary">Inicio</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <article class="dna-card">
          <div class="boleta-head">
            <div>
              <h2>D'Naida</h2>
              <p class="dna-muted">Gamarra · Lima, Perú</p>
            </div>
            <span class="dna-overline">BOLETA DE VENTA · {{ boleta().numero }}</span>
          </div>

          <div class="dna-form-row">
            <div>
              <span class="dna-muted">Fecha y hora</span>
              <p><strong>{{ boleta().fecha }} · {{ boleta().hora }}</strong></p>
            </div>
            <div>
              <span class="dna-muted">Tipo / Nivel</span>
              <p><strong>{{ boleta().tipoVenta }} · {{ boleta().nivel }}</strong></p>
            </div>
            <div>
              <span class="dna-muted">Pago</span>
              <p><strong>{{ boleta().metodoPago }} · Confirmado</strong></p>
            </div>
          </div>

          <div class="dna-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DETALLE</th>
                  <th>VARIANTE</th>
                  <th>CANT.</th>
                  <th>IMPORTE</th>
                </tr>
              </thead>
              <tbody>
                @for (item of boleta().items; track $index) {
                  <tr>
                    <td><strong>{{ item.nombre }} · {{ item.codigo }}</strong></td>
                    <td>{{ item.talla }} · {{ item.color }}</td>
                    <td>{{ item.cantidad }} × S/ {{ item.precioUnitario.toFixed(2) }}</td>
                    <td>S/ {{ item.subtotal.toFixed(2) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="total-bar">
            <div>
              <p class="dna-overline">TOTAL PAGADO</p>
              <p class="dna-muted">{{ boleta().piezas }} prendas · {{ boleta().precioEtiqueta }}</p>
            </div>
            <strong class="total-big">S/ {{ boleta().total.toFixed(2) }}</strong>
          </div>

          <p class="dna-muted">
            Cambios dentro de los 7 días calendario, presentando esta boleta.
          </p>
        </article>

        <aside class="dna-card no-print">
          <h2>¿Qué sigue?</h2>
          <button type="button" class="dna-btn dna-btn-primary dna-btn-full" (click)="imprimir()">
            Imprimir boleta
          </button>
          <button type="button" class="dna-btn dna-btn-secondary dna-btn-full" (click)="enviarWhatsapp()">
            Enviar por WhatsApp
          </button>
          <a routerLink="/ventas" class="dna-btn dna-btn-secondary dna-btn-full">
            + Nueva venta
          </a>
          @if (aviso()) {
            <div class="dna-feedback">{{ aviso() }}</div>
          }
          <p class="dna-muted">Comprobante listo para entregar al cliente.</p>
        </aside>
      </section>
    </div>
  `,
  styles: [`
    .boleta-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .total-bar {
      background: var(--color-primary-light);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .total-big { font-size: 30px; font-weight: 800; }
  `]
})
export class BoletaEmitida {
  private route = inject(ActivatedRoute);
  private store = inject(DnaidaStoreService);

  aviso = signal('');

  readonly boleta = computed(() => {
    const numero = this.route.snapshot.paramMap.get('numero');
    return (
      this.store.boletas().find(b => b.numero === numero) ??
      this.store.boletas()[0]
    );
  });

  volver(): void {
    window.history.back();
  }

  imprimir(): void {
    window.print();
  }

  enviarWhatsapp(): void {
    const b = this.boleta();
    if (!b) return;
    const detalle = b.items
      .map(i => `• ${i.nombre} (${i.talla}/${i.color}) x${i.cantidad}: S/ ${i.subtotal.toFixed(2)}`)
      .join('\n');
    const texto =
      `*D'Naida · Boleta ${b.numero}*\n` +
      `Fecha: ${b.fecha} · ${b.hora}\n` +
      `Pago: ${b.metodoPago}\n\n` +
      `${detalle}\n\n` +
      `*Total pagado: S/ ${b.total.toFixed(2)}*\n` +
      `Gracias por tu compra. Cambios dentro de los 7 días calendario.`;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(texto).catch(() => {});
    }
    const url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    this.aviso.set(`Abriendo WhatsApp con el resumen de la boleta ${b.numero} (también copiado al portapapeles).`);
  }
}
