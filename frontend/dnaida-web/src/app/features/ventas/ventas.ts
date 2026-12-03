import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { MetodoPago, VentaItem } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  templateUrl: './ventas.html',
  styleUrl: './ventas.scss'
})
export class Ventas {
  readonly store = inject(DnaidaStoreService);
  private router = inject(Router);

  busqueda = signal('');
  productoCodigoSeleccionado = signal('BD-001');
  tallaSeleccionada = signal('6 meses');
  colorSeleccionado = signal('Rosa');
  cantidadAgregar = signal(3);
  metodoPago = signal<MetodoPago>('Yape');
  errorMensaje = signal('');

  carrito = signal<VentaItem[]>([
    {
      codigo: 'BD-001',
      nombre: 'Body de algodón',
      talla: '6 meses',
      color: 'Rosa',
      cantidad: 3,
      precioUnitario: 25,
      subtotal: 75
    },
    {
      codigo: 'CJ-002',
      nombre: 'Conjunto osito',
      talla: '12 meses',
      color: 'Beige',
      cantidad: 1,
      precioUnitario: 53,
      subtotal: 53
    }
  ]);

  readonly productosFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const lista = this.store.productos();
    if (!q) return lista;
    return lista.filter(
      p => p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q)
    );
  });

  readonly productoActual = computed(() => {
    const lista = this.productosFiltrados();
    return (
      lista.find(p => p.codigo === this.productoCodigoSeleccionado()) ??
      lista[0] ??
      this.store.productos()[0]
    );
  });

  readonly totalPiezas = computed(() =>
    this.carrito().reduce((sum, item) => sum + item.cantidad, 0)
  );

  readonly nivelInfo = computed(() => this.store.nivelPorCantidad(this.totalPiezas()));

  readonly carritoRecalculado = computed(() => {
    const nivel = this.nivelInfo().nivel;
    return this.carrito().map(item => {
      const prod = this.store.productos().find(p => p.codigo === item.codigo);
      const precioUnitario = prod ? this.store.precioPorNivel(prod, nivel) : item.precioUnitario;
      return {
        ...item,
        precioUnitario,
        subtotal: precioUnitario * item.cantidad
      };
    });
  });

  readonly totalPagar = computed(() =>
    this.carritoRecalculado().reduce((sum, item) => sum + item.subtotal, 0)
  );

  seleccionarProducto(codigo: string): void {
    this.productoCodigoSeleccionado.set(codigo);
    const prod = this.store.productos().find(p => p.codigo === codigo);
    if (prod) {
      this.tallaSeleccionada.set(prod.tallaPorDefecto);
      this.colorSeleccionado.set(prod.colorPorDefecto);
    }
  }

  agregarProducto(): void {
    const prod = this.productoActual();
    const cant = Math.max(1, Number(this.cantidadAgregar()) || 1);
    if (!prod) return;
    if (cant > prod.stock) {
      this.errorMensaje.set(`Stock insuficiente para ${prod.nombre} (disponible: ${prod.stock}).`);
      return;
    }
    this.errorMensaje.set('');

    this.carrito.update(items => {
      const idx = items.findIndex(
        i =>
          i.codigo === prod.codigo &&
          i.talla === this.tallaSeleccionada() &&
          i.color === this.colorSeleccionado()
      );
      if (idx >= 0) {
        return items.map((item, i) =>
          i === idx ? { ...item, cantidad: item.cantidad + cant } : item
        );
      }
      return [
        ...items,
        {
          codigo: prod.codigo,
          nombre: prod.nombre,
          talla: this.tallaSeleccionada(),
          color: this.colorSeleccionado(),
          cantidad: cant,
          precioUnitario: prod.precioUnidad,
          subtotal: prod.precioUnidad * cant
        }
      ];
    });
  }

  quitarItem(index: number): void {
    this.carrito.update(items => items.filter((_, i) => i !== index));
  }

  cobrarYEmitir(): void {
    if (!this.store.cajaAbierta()) {
      this.errorMensaje.set('Debes abrir caja antes de emitir una boleta.');
      return;
    }
    const items = this.carritoRecalculado();
    if (!items.length) {
      this.errorMensaje.set('Agrega al menos una prenda a la venta.');
      return;
    }
    const boleta = this.store.emitirBoleta(items, this.metodoPago());
    this.carrito.set([]);
    this.router.navigate(['/ventas/boleta', boleta.numero]);
  }
}
