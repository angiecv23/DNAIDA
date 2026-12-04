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
  productoCodigoSeleccionado = signal('');
  tallaSeleccionada = signal('');
  colorSeleccionado = signal('');
  cantidadAgregar = signal(1);
  metodoPago = signal<MetodoPago>('Efectivo');
  montoRecibido = signal<number | null>(null);
  errorMensaje = signal('');

  carrito = signal<VentaItem[]>([]);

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
      this.store.productos()[0] ??
      null
    );
  });

  readonly tallaActiva = computed(() => {
    const prod = this.productoActual();
    const sel = this.tallaSeleccionada();
    if (!prod) return sel;
    return sel && prod.tallas.includes(sel) ? sel : prod.tallaPorDefecto;
  });

  readonly colorActivo = computed(() => {
    const prod = this.productoActual();
    const sel = this.colorSeleccionado();
    if (!prod) return sel;
    return sel && prod.colores.includes(sel) ? sel : prod.colorPorDefecto;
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

  readonly vuelto = computed(() => {
    const recibido = Number(this.montoRecibido() ?? 0);
    if (!recibido || recibido < this.totalPagar()) return 0;
    return recibido - this.totalPagar();
  });

  readonly efectivoInsuficiente = computed(() => {
    if (this.metodoPago() !== 'Efectivo') return false;
    const recibido = this.montoRecibido();
    return recibido !== null && recibido > 0 && recibido < this.totalPagar();
  });

  onBusquedaChange(valor: string): void {
    this.busqueda.set(valor);
    const primero = this.productosFiltrados()[0];
    if (primero) {
      this.seleccionarProducto(primero.codigo);
    }
  }

  seleccionarProducto(codigo: string): void {
    this.productoCodigoSeleccionado.set(codigo);
    const prod = this.store.productos().find(p => p.codigo === codigo);
    if (prod) {
      this.tallaSeleccionada.set(prod.tallaPorDefecto);
      this.colorSeleccionado.set(prod.colorPorDefecto);
      if ((Number(this.cantidadAgregar()) || 1) > prod.stock && prod.stock > 0) {
        this.cantidadAgregar.set(prod.stock);
      }
    }
    this.errorMensaje.set('');
  }

  private cantidadEnCarrito(codigo: string): number {
    return this.carrito()
      .filter(i => i.codigo === codigo)
      .reduce((sum, i) => sum + i.cantidad, 0);
  }

  agregarProducto(): void {
    const prod = this.productoActual();
    const cant = Math.max(1, Math.floor(Number(this.cantidadAgregar()) || 1));
    if (!prod) {
      this.errorMensaje.set('No hay productos disponibles para agregar.');
      return;
    }

    const yaEnCarrito = this.cantidadEnCarrito(prod.codigo);
    if (yaEnCarrito + cant > prod.stock) {
      const disponible = Math.max(0, prod.stock - yaEnCarrito);
      this.errorMensaje.set(
        `Stock insuficiente para ${prod.nombre}. Disponible restante: ${disponible} uds.`
      );
      return;
    }

    this.errorMensaje.set('');
    const talla = this.tallaActiva();
    const color = this.colorActivo();

    this.carrito.update(items => {
      const idx = items.findIndex(
        i => i.codigo === prod.codigo && i.talla === talla && i.color === color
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
          talla,
          color,
          cantidad: cant,
          precioUnitario: prod.precioUnidad,
          subtotal: prod.precioUnidad * cant
        }
      ];
    });
  }

  cambiarCantidadItem(index: number, delta: number): void {
    const item = this.carrito()[index];
    if (!item) return;

    const nuevaCant = item.cantidad + delta;
    if (nuevaCant <= 0) {
      this.quitarItem(index);
      return;
    }

    const prod = this.store.productos().find(p => p.codigo === item.codigo);
    if (prod && delta > 0) {
      const otrosMismoProd = this.cantidadEnCarrito(item.codigo) - item.cantidad;
      if (otrosMismoProd + nuevaCant > prod.stock) {
        this.errorMensaje.set(
          `Stock máximo alcanzado para ${prod.nombre} (${prod.stock} uds. disponibles).`
        );
        return;
      }
    }

    this.errorMensaje.set('');
    this.carrito.update(items =>
      items.map((it, i) => (i === index ? { ...it, cantidad: nuevaCant } : it))
    );
  }

  quitarItem(index: number): void {
    this.errorMensaje.set('');
    this.carrito.update(items => items.filter((_, i) => i !== index));
  }

  vaciarCarrito(): void {
    this.errorMensaje.set('');
    this.carrito.set([]);
    this.montoRecibido.set(null);
  }

  fijarMontoRecibido(monto: number): void {
    this.montoRecibido.set(monto);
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
    if (this.efectivoInsuficiente()) {
      this.errorMensaje.set('El monto recibido en efectivo es menor al total a pagar.');
      return;
    }

    const boleta = this.store.emitirBoleta(items, this.metodoPago());
    this.vaciarCarrito();
    this.router.navigate(['/ventas/boleta', boleta.numero]);
  }
}
