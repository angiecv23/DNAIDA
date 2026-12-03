import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-asistente-ia',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  templateUrl: './asistente-ia.html',
  styleUrl: './asistente-ia.scss'
})
export class AsistenteIa {
  readonly store = inject(DnaidaStoreService);

  pregunta = signal('¿Cuánta tela jersey rosa necesito para 24 polos talla 4?');
  respuesta = signal('');

  readonly ejemplos = [
    '¿Qué producto se vende más?',
    '¿Qué proveedor me conviene?',
    '¿Cuánto gané esta semana?'
  ];

  preguntar(texto?: string): void {
    const q = (texto ?? this.pregunta()).trim();
    if (!q) return;
    this.pregunta.set(q);

    const lower = q.toLowerCase();
    if (lower.includes('tela') || lower.includes('24 polos')) {
      this.respuesta.set(
        'Para 24 polos talla 4 necesitas aproximadamente 10 metros de tela jersey (estimado S/ 180.00 con Textiles Sol) y 2 conos de hilo rosa.'
      );
    } else if (lower.includes('vende más') || lower.includes('vende mas')) {
      this.respuesta.set(
        'El producto con mayor rotación esta semana es Body de algodón (BD-001) en nivel Por mayor (Precio 3: S/ 25.00).'
      );
    } else if (lower.includes('proveedor')) {
      this.respuesta.set(
        'Textiles Sol ofrece el mejor precio actual para tela jersey de algodón: S/ 18.00 / m (S/ 75.00 más económico por 50 m frente a Telas Gamarra).'
      );
    } else if (lower.includes('gané') || lower.includes('gane') || lower.includes('semana')) {
      this.respuesta.set(
        'La utilidad bruta estimada de la semana es S/ 1,580.00 sobre S/ 3,511.00 en ventas registradas.'
      );
    } else {
      this.respuesta.set(
        `Consulta registrada: "${q}". Tienes ${this.store.productosBajoStock().length} productos con stock bajo listos para planificar reposición.`
      );
    }
  }
}
