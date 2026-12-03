import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './inventario.html',
  styleUrl: './inventario.scss'
})
export class Inventario {
  readonly store = inject(DnaidaStoreService);

  busqueda = signal('');
  disponibilidad = signal<'Todos' | 'Stock bajo' | 'Disponible'>('Todos');

  readonly stockTotalPiezas = computed(() =>
    this.store.productos().reduce((sum, p) => sum + p.stock, 0)
  );

  readonly productosFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const disp = this.disponibilidad();
    return this.store.productos().filter(p => {
      const matchTexto =
        !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.colorPorDefecto.toLowerCase().includes(q);
      const esBajo = p.stock <= p.stockMinimo;
      const matchDisp =
        disp === 'Todos' ||
        (disp === 'Stock bajo' && esBajo) ||
        (disp === 'Disponible' && !esBajo);
      return matchTexto && matchDisp;
    });
  });
}
