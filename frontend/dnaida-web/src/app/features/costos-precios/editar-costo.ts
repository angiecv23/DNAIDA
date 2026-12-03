import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-editar-costo',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">GESTIÓN / COSTOS Y PRECIOS / EDITAR</p>
        <app-page-header
          [title]="'Editar costos · ' + articulo()"
          description="Ajusta el costo de materiales y servicio de taller para recalcular la utilidad de cada nivel."
          [showDivider]="false">
          <a routerLink="/costos" class="dna-btn dna-btn-secondary">← Volver a Costos</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <form class="dna-card" (ngSubmit)="guardar()">
          <h2>Componentes de costo unitario (S/)</h2>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="ec-tela">Tela (S/)</label>
              <input id="ec-tela" name="tela" type="number" step="0.1" [ngModel]="tela()" (ngModelChange)="tela.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ec-hilo">Hilo (S/)</label>
              <input id="ec-hilo" name="hilo" type="number" step="0.1" [ngModel]="hilo()" (ngModelChange)="hilo.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ec-taller">Taller (S/)</label>
              <input id="ec-taller" name="taller" type="number" step="0.1" [ngModel]="taller()" (ngModelChange)="taller.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ec-otros">Otros (S/)</label>
              <input id="ec-otros" name="otros" type="number" step="0.1" [ngModel]="otros()" (ngModelChange)="otros.set(+$event)" />
            </div>
          </div>

          <h2>Lista de precios de venta (S/)</h2>
          <div class="dna-form-row">
            <div class="dna-field">
              <label for="ec-p1">Precio 1 · Unidad</label>
              <input id="ec-p1" name="p1" type="number" step="0.5" [ngModel]="precio1()" (ngModelChange)="precio1.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ec-p3">Precio 3 · Por mayor</label>
              <input id="ec-p3" name="p3" type="number" step="0.5" [ngModel]="precio3()" (ngModelChange)="precio3.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ec-p2">Precio 2 · Docena</label>
              <input id="ec-p2" name="p2" type="number" step="0.5" [ngModel]="precio2()" (ngModelChange)="precio2.set(+$event)" />
            </div>
          </div>

          @if (guardado()) {
            <div class="dna-feedback">Estructura de costos y precios actualizada.</div>
          }

          <div style="display: flex; gap: 12px;">
            <button type="submit" class="dna-btn dna-btn-primary">Guardar cambios</button>
            <a routerLink="/costos" class="dna-btn dna-btn-secondary">Cancelar</a>
          </div>
        </form>

        <aside class="dna-card">
          <h2>Resumen calculado</h2>
          <div class="dna-summary-soft">
            <span class="dna-muted">Costo unitario total</span>
            <strong style="font-size: 28px;">S/ {{ costoTotal().toFixed(2) }}</strong>
          </div>
          <div class="dna-line">
            <span>Utilidad P. 1 (Unidad)</span>
            <strong>S/ {{ (precio1() - costoTotal()).toFixed(2) }}</strong>
          </div>
          <div class="dna-line">
            <span>Utilidad P. 3 (Por mayor)</span>
            <strong>S/ {{ (precio3() - costoTotal()).toFixed(2) }}</strong>
          </div>
          <div class="dna-line" style="color: var(--color-success);">
            <strong>Utilidad P. 2 (Docena)</strong>
            <strong>S/ {{ (precio2() - costoTotal()).toFixed(2) }}</strong>
          </div>
        </aside>
      </section>
    </div>
  `
})
export class EditarCosto implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private store = inject(DnaidaStoreService);

  codigo = signal('BD-001');
  articulo = signal('');
  tela = signal(0);
  hilo = signal(0);
  taller = signal(0);
  otros = signal(0);
  precio1 = signal(0);
  precio3 = signal(0);
  precio2 = signal(0);
  guardado = signal(false);

  readonly costoTotal = computed(
    () => (Number(this.tela()) || 0) + (Number(this.hilo()) || 0) + (Number(this.taller()) || 0) + (Number(this.otros()) || 0)
  );

  ngOnInit(): void {
    const cod = this.route.snapshot.paramMap.get('codigo') ?? 'BD-001';
    const item = this.store.costosPrecios().find(c => c.codigo === cod) ?? this.store.costosPrecios()[0];
    this.codigo.set(item.codigo);
    this.articulo.set(item.articulo);
    this.tela.set(item.tela);
    this.hilo.set(item.hilo);
    this.taller.set(item.taller);
    this.otros.set(item.otros);
    this.precio1.set(item.precio1);
    this.precio3.set(item.precio3);
    this.precio2.set(item.precio2);
  }

  guardar(): void {
    this.store.actualizarEstructuraCosto(this.codigo(), {
      tela: Number(this.tela()) || 0,
      hilo: Number(this.hilo()) || 0,
      taller: Number(this.taller()) || 0,
      otros: Number(this.otros()) || 0,
      precio1: Number(this.precio1()) || 0,
      precio3: Number(this.precio3()) || 0,
      precio2: Number(this.precio2()) || 0
    });
    this.store.actualizarProducto(this.codigo(), {
      precioUnidad: Number(this.precio1()) || 0,
      precioMayor: Number(this.precio3()) || 0,
      precioDocena: Number(this.precio2()) || 0
    });
    this.guardado.set(true);
    setTimeout(() => this.router.navigate(['/costos']), 500);
  }
}
