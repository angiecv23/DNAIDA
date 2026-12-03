import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-editar-producto',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">INVENTARIO / EDITAR PRODUCTO</p>
        <app-page-header
          [title]="'Editar ' + nombre()"
          [description]="'Código: ' + codigo() + ' · Actualiza datos comerciales y alerta de stock mínimo.'"
          [showDivider]="false">
          <a [routerLink]="['/inventario/kardex', codigo()]" class="dna-btn dna-btn-secondary">← Volver al Kárdex</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <form class="dna-card" (ngSubmit)="guardar()">
          <h2>Información de la prenda</h2>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="ep-nombre">Nombre del producto</label>
              <input id="ep-nombre" name="nombre" type="text" [ngModel]="nombre()" (ngModelChange)="nombre.set($event)" required />
            </div>
            <div class="dna-field">
              <label for="ep-min">Stock mínimo de alerta</label>
              <input id="ep-min" name="stockMinimo" type="number" min="1" [ngModel]="stockMinimo()" (ngModelChange)="stockMinimo.set(+$event)" />
            </div>
          </div>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="ep-talla">Talla principal</label>
              <input id="ep-talla" name="talla" type="text" [ngModel]="tallaPorDefecto()" (ngModelChange)="tallaPorDefecto.set($event)" />
            </div>
            <div class="dna-field">
              <label for="ep-color">Color principal</label>
              <input id="ep-color" name="color" type="text" [ngModel]="colorPorDefecto()" (ngModelChange)="colorPorDefecto.set($event)" />
            </div>
          </div>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="ep-p1">Precio 1 · Unidad (S/)</label>
              <input id="ep-p1" name="p1" type="number" step="0.5" [ngModel]="precioUnidad()" (ngModelChange)="precioUnidad.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ep-p3">Precio 3 · Por mayor (S/)</label>
              <input id="ep-p3" name="p3" type="number" step="0.5" [ngModel]="precioMayor()" (ngModelChange)="precioMayor.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="ep-p2">Precio 2 · Docena (S/)</label>
              <input id="ep-p2" name="p2" type="number" step="0.5" [ngModel]="precioDocena()" (ngModelChange)="precioDocena.set(+$event)" />
            </div>
          </div>

          @if (guardado()) {
            <div class="dna-feedback">Producto actualizado correctamente.</div>
          }

          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <button type="submit" class="dna-btn dna-btn-primary">Guardar cambios</button>
            <a [routerLink]="['/inventario/kardex', codigo()]" class="dna-btn dna-btn-secondary">Cancelar</a>
          </div>
        </form>

        <aside class="dna-card dna-card-soft">
          <h2>Regla de stock</h2>
          <p class="dna-muted">
            El saldo físico del producto ({{ stockActual() }} uds.) se actualiza automáticamente con las entradas de taller, ventas y cambios.
          </p>
          <a routerLink="/costos" class="dna-btn dna-btn-secondary dna-btn-full">
            Ver estructura de costos
          </a>
        </aside>
      </section>
    </div>
  `
})
export class EditarProducto implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private store = inject(DnaidaStoreService);

  codigo = signal('BD-001');
  nombre = signal('');
  tallaPorDefecto = signal('');
  colorPorDefecto = signal('');
  stockMinimo = signal(5);
  stockActual = signal(0);
  precioUnidad = signal(0);
  precioMayor = signal(0);
  precioDocena = signal(0);
  guardado = signal(false);

  ngOnInit(): void {
    const cod = this.route.snapshot.paramMap.get('codigo') ?? 'BD-001';
    const prod = this.store.productos().find(p => p.codigo === cod) ?? this.store.productos()[0];
    this.codigo.set(prod.codigo);
    this.nombre.set(prod.nombre);
    this.tallaPorDefecto.set(prod.tallaPorDefecto);
    this.colorPorDefecto.set(prod.colorPorDefecto);
    this.stockMinimo.set(prod.stockMinimo);
    this.stockActual.set(prod.stock);
    this.precioUnidad.set(prod.precioUnidad);
    this.precioMayor.set(prod.precioMayor);
    this.precioDocena.set(prod.precioDocena);
  }

  guardar(): void {
    this.store.actualizarProducto(this.codigo(), {
      nombre: this.nombre().trim(),
      tallaPorDefecto: this.tallaPorDefecto().trim(),
      colorPorDefecto: this.colorPorDefecto().trim(),
      stockMinimo: Number(this.stockMinimo()) || 5,
      precioUnidad: Number(this.precioUnidad()) || 0,
      precioMayor: Number(this.precioMayor()) || 0,
      precioDocena: Number(this.precioDocena()) || 0
    });
    this.guardado.set(true);
    setTimeout(() => this.router.navigate(['/inventario/kardex', this.codigo()]), 600);
  }
}
