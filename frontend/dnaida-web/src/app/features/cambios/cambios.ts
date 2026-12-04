import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { BoletaVenta, CambioRegistro } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-cambios',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './cambios.html',
  styleUrl: './cambios.scss'
})
export class Cambios {
  readonly store = inject(DnaidaStoreService);
  private router = inject(Router);

  paso = signal<1 | 2 | 3>(1);
  numeroBusqueda = signal('B001-00128');
  boletaEncontrada = signal<BoletaVenta | null>(this.store.boletas()[0] ?? null);
  errorBusqueda = signal('');

  indicePrendaDevuelta = signal(0);
  nuevoProductoCodigo = signal('BD-014');
  nuevaTalla = signal('9 meses');
  nuevoColor = signal('Crema');

  ultimoCambio = signal<CambioRegistro | null>(this.store.cambios()[0] ?? null);
  cobroEmitido = signal(false);

  private parsearFechaBoleta(fechaTexto: string): Date | null {
    const partes = (fechaTexto || '').split('/').map(p => Number(p.trim()));
    if (partes.length === 3 && partes[0] > 0 && partes[1] > 0 && partes[2] > 2000) {
      return new Date(partes[2], partes[1] - 1, partes[0]);
    }
    return null;
  }

  readonly fechaLimiteCambio = computed(() => {
    const b = this.boletaEncontrada();
    if (!b) return '—';
    const dt = this.parsearFechaBoleta(b.fecha);
    if (!dt) return '7 días desde la emisión';
    dt.setDate(dt.getDate() + 7);
    return dt.toLocaleDateString('es-PE');
  });

  readonly fueraDePlazo = computed(() => {
    const b = this.boletaEncontrada();
    if (!b) return false;
    const dt = this.parsearFechaBoleta(b.fecha);
    if (!dt) return false;
    dt.setDate(dt.getDate() + 7);
    dt.setHours(23, 59, 59, 999);
    return new Date() > dt;
  });

  readonly prendaDevueltaActual = computed(() => {
    const b = this.boletaEncontrada();
    if (!b || !b.items.length) return null;
    return b.items[this.indicePrendaDevuelta()] ?? b.items[0];
  });

  readonly productoNuevoActual = computed(() =>
    this.store.productos().find(p => p.codigo === this.nuevoProductoCodigo()) ??
    this.store.productos()[0]
  );

  readonly precioVigenteNuevaPrenda = computed(() => {
    const prod = this.productoNuevoActual();
    const nivel = this.boletaEncontrada()?.nivel ?? 'Por mayor';
    return this.store.precioPorNivel(prod, nivel);
  });

  readonly diferencia = computed(() => {
    const devuelta = this.prendaDevueltaActual();
    if (!devuelta) return 0;
    return this.precioVigenteNuevaPrenda() - devuelta.precioUnitario;
  });

  buscarBoleta(): void {
    const q = this.numeroBusqueda().trim().toUpperCase();
    const match = this.store.boletas().find(b => b.numero.toUpperCase() === q);
    if (!match) {
      this.boletaEncontrada.set(null);
      this.errorBusqueda.set(`No se encontró la boleta ${q || 'ingresada'}.`);
      return;
    }
    this.errorBusqueda.set('');
    this.boletaEncontrada.set(match);
    this.indicePrendaDevuelta.set(0);
  }

  irAPaso2(): void {
    if (!this.boletaEncontrada() || this.fueraDePlazo()) return;
    this.paso.set(2);
  }

  seleccionarNuevoProducto(codigo: string): void {
    this.nuevoProductoCodigo.set(codigo);
    const prod = this.store.productos().find(p => p.codigo === codigo);
    if (prod) {
      this.nuevaTalla.set(prod.tallaPorDefecto);
      this.nuevoColor.set(prod.colorPorDefecto);
    }
  }

  confirmarCambio(): void {
    const boleta = this.boletaEncontrada();
    const devuelta = this.prendaDevueltaActual();
    const nueva = this.productoNuevoActual();
    if (!boleta || !devuelta || !nueva) return;

    const registro = this.store.registrarCambio({
      boletaOriginal: boleta.numero,
      prendaDevuelta: {
        codigo: devuelta.codigo,
        nombre: devuelta.nombre,
        talla: devuelta.talla,
        color: devuelta.color,
        precioPagado: devuelta.precioUnitario
      },
      prendaEntregada: {
        codigo: nueva.codigo,
        nombre: nueva.nombre,
        talla: this.nuevaTalla(),
        color: this.nuevoColor(),
        precioVigente: this.precioVigenteNuevaPrenda()
      },
      nivelConservado: `${boleta.nivel} · ${boleta.nivel === 'Docena' ? 'Precio 2' : boleta.nivel === 'Por mayor' ? 'Precio 3' : 'Precio 1'}`,
      diferencia: this.diferencia()
    });
    this.ultimoCambio.set(registro);
    this.cobroEmitido.set(false);
    this.paso.set(3);
  }

  cobrarDiferencia(): void {
    const cambio = this.ultimoCambio();
    if (!cambio) return;
    if (cambio.diferencia > 0) {
      const boletaDif = this.store.emitirBoleta(
        [
          {
            codigo: cambio.prendaEntregada.codigo,
            nombre: `Diferencia cambio · ${cambio.prendaEntregada.nombre}`,
            talla: cambio.prendaEntregada.talla,
            color: cambio.prendaEntregada.color,
            cantidad: 1,
            precioUnitario: cambio.diferencia,
            subtotal: cambio.diferencia
          }
        ],
        'Efectivo'
      );
      this.router.navigate(['/ventas/boleta', boletaDif.numero]);
      return;
    }
    this.cobroEmitido.set(true);
  }
}
