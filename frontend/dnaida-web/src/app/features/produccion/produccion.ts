import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { ToastService } from '../../core/services/toast.service';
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
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  recepcionDestacada = signal(false);

  // Filtro de estado
  filtroEstado = signal<'Todos' | EstadoLote>('Todos');
  readonly filtrosEstado: ('Todos' | EstadoLote)[] = ['Todos', 'Corte', 'En confección', 'Acabado', 'Recibido'];

  // Nuevo lote
  nuevoProductoCodigo = signal('PL-003');
  nuevasPiezas = signal(24);
  nuevoTaller = signal('Taller Rosita');
  nuevaEntrega = signal('');

  // Actualizar estado & Recepción
  loteSeleccionadoCodigo = signal('L-033');
  estadoNuevo = signal<EstadoLote>('Acabado');
  fechaActualizacion = signal(new Date().toLocaleDateString('es-PE'));

  cantidadRecibida = signal(24);
  prendasObservadas = signal(0);
  fechaRecepcion = signal(new Date().toLocaleDateString('es-PE'));
  mensaje = signal('');

  readonly lotesFiltrados = computed(() => {
    const f = this.filtroEstado();
    const todos = this.store.lotes();
    return f === 'Todos' ? todos : todos.filter(l => l.estado === f);
  });

  readonly resumenProduccion = computed(() => {
    const todos = this.store.lotes();
    const enProceso = todos.filter(l => l.estado !== 'Recibido');
    const recibidos = todos.filter(l => l.estado === 'Recibido');
    const piezasEnTaller = enProceso.reduce((sum, l) => sum + l.piezas, 0);
    return {
      enProceso: enProceso.length,
      piezasEnTaller,
      recibidos: recibidos.length
    };
  });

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

  seleccionarParaRecibir(codigo: string, hacerScroll = false): void {
    this.loteSeleccionadoCodigo.set(codigo);
    const lote = this.store.lotes().find(l => l.codigo === codigo);
    if (lote) {
      this.cantidadRecibida.set(lote.piezas);
      this.prendasObservadas.set(0);
      if (lote.estado !== 'Recibido') {
        this.estadoNuevo.set(lote.estado);
      }
    }
    if (hacerScroll) {
      this.recepcionDestacada.set(true);
      this.toast.info(`Lote ${codigo} seleccionado. Confirma las piezas en "Recepción del lote".`);
      setTimeout(() => {
        document.getElementById('card-recepcion-lote')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
      setTimeout(() => this.recepcionDestacada.set(false), 2500);
    }
  }

  crearLote(): void {
    const prod =
      this.store.productos().find(p => p.codigo === this.nuevoProductoCodigo()) ??
      this.store.productos()[0];
    const piezas = Number(this.nuevasPiezas()) || 0;
    if (!prod || piezas <= 0) {
      this.toast.aviso('Selecciona un producto y una cantidad mayor a 0.');
      return;
    }

    const creado = this.store.crearLote({
      producto: `${prod.nombre} · ${prod.tallaPorDefecto}`,
      productoCodigo: prod.codigo,
      piezas,
      estado: 'Corte',
      entregaPrevista: this.nuevaEntrega() || new Date().toLocaleDateString('es-PE'),
      taller: this.nuevoTaller(),
      responsable: 'Carmen'
    });
    this.filtroEstado.set('Todos');
    this.loteSeleccionadoCodigo.set(creado.codigo);
    this.cantidadRecibida.set(piezas);
    const msg = `Lote ${creado.codigo} creado en estado Corte (${piezas} uds.).`;
    this.mensaje.set(msg);
    this.toast.exito(msg);
  }

  guardarEstado(): void {
    const lote = this.loteSeleccionado();
    if (!lote) return;
    this.store.actualizarEstadoLote(lote.codigo, this.estadoNuevo());
    const msg = `Estado del lote ${lote.codigo} actualizado a ${this.estadoNuevo()}.`;
    this.mensaje.set(msg);
    this.toast.exito(msg);
  }

  avanzarEstado(codigo: string, estadoActual: EstadoLote): void {
    const siguiente: Record<EstadoLote, EstadoLote | null> = {
      Corte: 'En confección',
      'En confección': 'Acabado',
      Acabado: null,
      Recibido: null
    };
    const next = siguiente[estadoActual];
    if (!next) return;
    this.store.actualizarEstadoLote(codigo, next);
    const msg = `Lote ${codigo} pasó a estado ${next}.`;
    this.mensaje.set(msg);
    this.toast.exito(msg);
  }

  eliminarLote(codigo: string): void {
    this.store.eliminarLote(codigo);
    const msg = `Lote ${codigo} eliminado correctamente.`;
    this.mensaje.set(msg);
    this.toast.info(msg);
  }

  registrarRecepcion(): void {
    const lote = this.loteSeleccionado();
    if (!lote) return;
    const recibida = Number(this.cantidadRecibida()) || 0;
    const observadas = Math.max(0, Number(this.prendasObservadas()) || 0);
    const buenas = Math.max(0, recibida - observadas);
    if (buenas <= 0) {
      this.toast.aviso('La cantidad de piezas buenas recibidas debe ser mayor a 0.');
      return;
    }
    this.store.recibirLote(lote.codigo, recibida, this.fechaRecepcion(), observadas);
    const msg = `Recepción registrada para ${lote.codigo}: +${buenas} piezas ingresaron al inventario y Kárdex.`;
    this.mensaje.set(msg);
    this.toast.exito(msg);
  }
}
