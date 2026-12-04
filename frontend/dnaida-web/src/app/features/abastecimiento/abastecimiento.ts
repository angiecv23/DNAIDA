import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { CotizacionProveedor } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-abastecimiento',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './abastecimiento.html',
  styleUrl: './abastecimiento.scss'
})
export class Abastecimiento implements OnInit {
  readonly store = inject(DnaidaStoreService);
  private route = inject(ActivatedRoute);

  material = signal('Tela jersey de algodón');
  modalidad = signal<'Por mayor' | 'Por menor'>('Por mayor');
  color = signal('Rosa bebé');
  cantidad = signal(50);
  readonly unidad = computed(() =>
    this.material().toLowerCase().includes('hilo') ? 'conos' : 'm'
  );
  precioUnitario = signal(18.0);
  proveedorSeleccionado = signal('Textiles Sol');
  mensajeCompra = signal('');
  cotizacionesVisibles = signal(true);

  readonly totalCompra = computed(
    () => (Number(this.cantidad()) || 0) * (Number(this.precioUnitario()) || 0)
  );

  readonly ultimaCompra = computed(() => this.store.compras()[0]);

  readonly cotizacionesCalculadas = computed<CotizacionProveedor[]>(() => {
    const cant = Math.max(1, Number(this.cantidad()) || 50);
    const matLower = this.material().toLowerCase();
    const esHilo = matLower.includes('hilo');
    const unidadLabel = this.unidad();

    const activos = this.store.proveedores().filter(p => p.activo);
    const filtrados = activos.filter(p => {
      const pMat = (p.material || '').toLowerCase();
      return esHilo ? pMat.includes('hilo') : !pMat.includes('hilo');
    });
    const base = filtrados.length ? filtrados : activos;

    const lista = base
      .map(p => {
        const matchPrecio = (p.precioReferencia || '').match(/(\d+(?:\.\d+)?)/);
        const precioUnit = matchPrecio ? Number(matchPrecio[1]) : Number(this.precioUnitario()) || 18;
        return {
          id: p.id,
          proveedor: p.nombre,
          material: p.material || this.material(),
          precioUnitario: precioUnit,
          cantidad: cant,
          unidad: unidadLabel,
          total: precioUnit * cant,
          masBarato: false
        };
      })
      .sort((a, b) => a.total - b.total);

    if (lista.length) {
      lista[0].masBarato = true;
    }
    return lista;
  });

  ngOnInit(): void {
    const mat = this.route.snapshot.queryParamMap.get('material');
    if (mat) this.material.set(mat);
  }

  consultarCotizacion(): void {
    this.cotizacionesVisibles.set(true);
    this.mensajeCompra.set(`Mostrando cotizaciones para ${this.material()} · ${this.cantidad()} ${this.unidad()}.`);
  }

  registrarCompra(): void {
    const cant = Number(this.cantidad());
    const precio = Number(this.precioUnitario());
    if (!cant || cant <= 0 || !precio || precio <= 0) return;

    this.store.registrarCompra({
      material: this.material(),
      modalidad: this.modalidad(),
      color: this.color(),
      cantidad: cant,
      unidad: this.unidad() === 'm' ? 'metros' : 'conos',
      precioUnitario: precio,
      total: cant * precio,
      proveedor: this.proveedorSeleccionado()
    });
    this.mensajeCompra.set(`Compra registrada con ${this.proveedorSeleccionado()} por S/ ${(cant * precio).toFixed(2)}.`);
  }

  comprarDesdeCotizacion(cot: CotizacionProveedor): void {
    this.proveedorSeleccionado.set(cot.proveedor);
    this.precioUnitario.set(cot.precioUnitario);
    this.registrarCompra();
  }
}
