import { HttpClient } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { SugerenciaIA } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-asistente-ia',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  templateUrl: './asistente-ia.html',
  styleUrl: './asistente-ia.scss'
})
export class AsistenteIa implements OnInit {
  readonly store = inject(DnaidaStoreService);
  private http = inject(HttpClient);

  pregunta = signal('¿Cuál es el stock actual de los productos?');
  respuesta = signal('');
  motorActivo = signal('');
  cargando = signal(false);

  proveedorIdWa = signal<number>(1);
  materialWa = signal('Tela jersey 30/1');
  estadoWa = signal('');
  whatsappUrl = signal('');
  mensajesWa = signal<any[]>([]);

  readonly ejemplos = [
    '¿Cuál es el stock actual de los productos?',
    '¿Qué productos tienen stock bajo?',
    '¿Qué proveedores e insumos tenemos registrados?',
    'Dame un reporte resumen de ventas'
  ];

  readonly sugerenciasStock = computed<SugerenciaIA[]>(() => {
    const costosMap = new Map(this.store.costosPrecios().map(c => [c.codigo, c]));
    return this.store.productosBajoStock().map(p => {
      const sugerenciaPiezas = Math.max(12, (p.stockMinimo - p.stock + 10));
      const c = costosMap.get(p.codigo);
      const costoUnit = c ? c.tela + c.hilo + c.taller + c.otros : p.precioUnidad * 0.55;
      return {
        id: `SUG-${p.codigo}`,
        productoCodigo: p.codigo,
        titulo: `Reponer ${p.nombre} (${p.tallaPorDefecto} · ${p.colorPorDefecto})`,
        stockActual: p.stock,
        sugerenciaPiezas,
        materialEstimado: 'Tela jersey + taller estimado',
        costoEstimado: costoUnit * sugerenciaPiezas
      };
    });
  });

  readonly motorEtiqueta = computed(() => {
    const m = this.motorActivo();
    if (!m) return '';
    if (m.includes('ReglasLocales')) return 'Base de datos local';
    if (m.includes('Gemini')) return 'Gemini IA · PostgreSQL';
    return m;
  });

  ngOnInit(): void {
    this.cargarMensajesWhatsApp();
  }

  preguntar(texto?: string): void {
    const q = (texto ?? this.pregunta()).trim();
    if (!q) return;
    this.pregunta.set(q);
    this.cargando.set(true);

    this.http
      .post<{ respuesta: string; proveedor: string }>(`${this.store.apiUrl}/asistente/preguntar`, { pregunta: q })
      .pipe(
        catchError(() =>
          of({
            proveedor: 'Fallback offline',
            respuesta: `Sin conexión al backend. Stock bajo local: ${this.store.productosBajoStock().length} productos.`
          })
        )
      )
      .subscribe(res => {
        this.respuesta.set(res.respuesta);
        this.motorActivo.set(res.proveedor);
        this.cargando.set(false);
      });
  }

  consultarProveedorWhatsApp(): void {
    const provId = Number(this.proveedorIdWa());
    const mat = this.materialWa().trim();
    if (!provId || !mat) return;

    this.estadoWa.set('Enviando consulta...');
    this.http
      .post<any>(`${this.store.apiUrl}/asistente/proveedores/consultar-whatsapp`, {
        proveedor_id: provId,
        material: mat
      })
      .pipe(catchError(err => of({ estado: 'ERROR', detalle: err?.error?.detail || 'No se pudo conectar al backend' })))
      .subscribe(res => {
        this.estadoWa.set(`${res.estado}: ${res.detalle}`);
        this.whatsappUrl.set(res.whatsapp_url || '');
        if (res.whatsapp_url) {
          window.open(res.whatsapp_url, '_blank', 'noopener');
        }
        this.cargarMensajesWhatsApp();
      });
  }

  cargarMensajesWhatsApp(): void {
    this.http
      .get<any[]>(`${this.store.apiUrl}/asistente/whatsapp/mensajes`)
      .pipe(catchError(() => of([])))
      .subscribe(lista => this.mensajesWa.set(lista || []));
  }
}
