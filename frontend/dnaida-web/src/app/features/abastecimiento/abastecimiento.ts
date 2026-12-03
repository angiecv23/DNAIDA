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
  unidad = signal('m');
  precioUnitario = signal(18.0);
  proveedorSeleccionado = signal('Textiles Sol');
  mensajeCompra = signal('');
  cotizacionesVisibles = signal(true);

  readonly totalCompra = computed(
    () => (Number(this.cantidad()) || 0) * (Number(this.precioUnitario()) || 0)
  );

  readonly ultimaCompra = computed(() => this.store.compras()[0]);

  readonly cotizacionesCalculadas = computed(() => {
    const cant = Number(this.cantidad()) || 50;
    return this.store.cotizaciones().map(c => ({
      ...c,
      cantidad: cant,
      total: c.precioUnitario * cant
    }));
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
