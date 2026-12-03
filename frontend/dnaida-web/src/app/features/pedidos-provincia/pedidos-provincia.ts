import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { EstadoPedidoProvincia } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-pedidos-provincia',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './pedidos-provincia.html',
  styleUrl: './pedidos-provincia.scss'
})
export class PedidosProvincia {
  readonly store = inject(DnaidaStoreService);

  busqueda = signal('');
  estadoFiltro = signal('Todos');
  pagoFiltro = signal('Todas');

  readonly pedidosFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const est = this.estadoFiltro();
    const pago = this.pagoFiltro();
    return this.store.pedidosProvincia().filter(p => {
      const matchTexto =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.clienteNombre.toLowerCase().includes(q) ||
        p.destino.toLowerCase().includes(q);
      const matchEstado = est === 'Todos' || p.estado === est;
      const matchPago = pago === 'Todas' || p.formaPago === pago;
      return matchTexto && matchEstado && matchPago;
    });
  });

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

  eliminar(id: string): void {
    this.store.eliminarPedidoProvincia(id);
  }
}
