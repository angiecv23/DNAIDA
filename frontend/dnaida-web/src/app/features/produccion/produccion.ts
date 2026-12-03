import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { EstadoLote } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-produccion',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './produccion.html',
  styleUrl: './produccion.scss'
})
export class Produccion implements OnInit {
  readonly store = inject(DnaidaStoreService);
  private route = inject(ActivatedRoute);

  // Nuevo lote
  nuevoProductoCodigo = signal('PL-003');
  nuevasPiezas = signal(24);
  nuevoTaller = signal('Taller Rosita');
  nuevaEntrega = signal('');

  // Actualizar estado & Recepción
  loteSeleccionadoCodigo = signal('L-033');
  estadoNuevo = signal<EstadoLote>('Acabado');
  fechaActualizacion = signal('20/11/2026');

  cantidadRecibida = signal(24);
  prendasObservadas = signal(0);
  fechaRecepcion = signal('20/11/2026');
  mensaje = signal('');

  readonly loteSeleccionado = computed(() =>
    this.store.lotes().find(l => l.codigo === this.loteSeleccionadoCodigo()) ?? this.store.lotes()[0]
  );

  ngOnInit(): void {
    const prod = this.route.snapshot.queryParamMap.get('producto');
    const cant = this.route.snapshot.queryParamMap.get('cantidad');
    if (prod) this.nuevoProductoCodigo.set(prod);
    if (cant) this.nuevasPiezas.set(Number(cant) || 24);
  }

  badgeEstado(estado: EstadoLote): 'teal' | 'warning' | 'info' | 'purple' {
    switch (estado) {
      case 'Recibido': return 'teal';
      case 'En confección': return 'warning';
      case 'Acabado': return 'purple';
      default: return 'info';
    }
  }

  seleccionarParaRecibir(codigo: string): void {
    this.loteSeleccionadoCodigo.set(codigo);
    const lote = this.store.lotes().find(l => l.codigo === codigo);
    if (lote) {
      this.cantidadRecibida.set(lote.piezas);
      this.prendasObservadas.set(0);
    }
  }

  crearLote(): void {
    const prod = this.store.productos().find(p => p.codigo === this.nuevoProductoCodigo());
    const piezas = Number(this.nuevasPiezas()) || 0;
    if (!prod || piezas <= 0) return;

    const creado = this.store.crearLote({
      producto: `${prod.nombre} · ${prod.tallaPorDefecto}`,
      productoCodigo: prod.codigo,
      piezas,
      estado: 'Corte',
      entregaPrevista: this.nuevaEntrega() || '25/11',
      taller: this.nuevoTaller(),
      responsable: 'Carmen'
    });
    this.loteSeleccionadoCodigo.set(creado.codigo);
    this.mensaje.set(`Lote ${creado.codigo} creado en estado Corte.`);
  }

  guardarEstado(): void {
    this.store.actualizarEstadoLote(this.loteSeleccionadoCodigo(), this.estadoNuevo());
    this.mensaje.set(`Estado del lote ${this.loteSeleccionadoCodigo()} actualizado a ${this.estadoNuevo()}.`);
  }

  registrarRecepcion(): void {
    const buenas = Math.max(0, (Number(this.cantidadRecibida()) || 0) - (Number(this.prendasObservadas()) || 0));
    this.store.recibirLote(this.loteSeleccionadoCodigo(), buenas, this.fechaRecepcion());
    this.mensaje.set(`Recepción registrada para ${this.loteSeleccionadoCodigo()}: +${buenas} piezas ingresaron al inventario y Kárdex.`);
  }
}
