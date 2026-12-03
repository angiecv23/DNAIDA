import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [RouterLink, PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">INVENTARIO / CATÁLOGO DE PRODUCTOS</p>
        <app-page-header
          title="Catálogo de prendas"
          description="Consulta y edita los precios, stock mínimo y variantes de tus productos."
          [showDivider]="false">
          <a routerLink="/inventario" class="dna-btn dna-btn-secondary">← Volver a Inventario</a>
        </app-page-header>
      </div>

      <article class="dna-card">
        <div class="dna-table-wrap">
          <table>
            <thead>
              <tr>
                <th>CÓDIGO</th>
                <th>PRODUCTO</th>
                <th>P. UNIDAD</th>
                <th>P. MAYOR</th>
                <th>P. DOCENA</th>
                <th>STOCK</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              @for (p of store.productos(); track p.codigo) {
                <tr>
                  <td><strong>{{ p.codigo }}</strong></td>
                  <td>{{ p.nombre }}</td>
                  <td>S/ {{ p.precioUnidad.toFixed(2) }}</td>
                  <td>S/ {{ p.precioMayor.toFixed(2) }}</td>
                  <td>S/ {{ p.precioDocena.toFixed(2) }}</td>
                  <td>
                    <app-badge [variant]="p.stock <= p.stockMinimo ? 'danger' : 'success'">
                      {{ p.stock }} uds.
                    </app-badge>
                  </td>
                  <td style="display: flex; gap: 8px;">
                    <a [routerLink]="['/productos/editar', p.codigo]" class="dna-btn dna-btn-primary dna-btn-sm">Editar</a>
                    <a [routerLink]="['/inventario/kardex', p.codigo]" class="dna-btn dna-btn-secondary dna-btn-sm">Kárdex</a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>
    </div>
  `
})
export class Productos {
  readonly store = inject(DnaidaStoreService);
}
