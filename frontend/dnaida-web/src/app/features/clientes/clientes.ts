import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { Cliente } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './clientes.html',
  styleUrl: './clientes.scss'
})
export class Clientes {
  readonly store = inject(DnaidaStoreService);

  busqueda = signal('');
  editandoId = signal<string | undefined>(undefined);

  nombre = signal('');
  telefono = signal('');
  documento = signal('');
  negocio = signal('');
  ciudad = signal('');
  agenciaPreferida = signal('Shalom');
  mensaje = signal('');

  readonly clientesFiltrados = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    return this.store.clientes().filter(c => {
      if (!q) return true;
      return (
        c.nombre.toLowerCase().includes(q) ||
        c.telefono.toLowerCase().includes(q) ||
        c.ciudad.toLowerCase().includes(q) ||
        c.negocio.toLowerCase().includes(q)
      );
    });
  });

  editar(cli: Cliente): void {
    this.editandoId.set(cli.id);
    this.nombre.set(cli.nombre);
    this.telefono.set(cli.telefono);
    this.documento.set(cli.documento);
    this.negocio.set(cli.negocio);
    this.ciudad.set(cli.ciudad);
    this.agenciaPreferida.set(cli.agenciaPreferida);
    this.mensaje.set('');
  }

  limpiarFormulario(): void {
    this.editandoId.set(undefined);
    this.nombre.set('');
    this.telefono.set('');
    this.documento.set('');
    this.negocio.set('');
    this.ciudad.set('');
    this.agenciaPreferida.set('Shalom');
  }

  guardar(): void {
    if (!this.nombre().trim() || !this.telefono().trim() || !this.ciudad().trim()) {
      this.mensaje.set('Completa nombre, teléfono y ciudad de destino.');
      return;
    }
    this.store.guardarCliente(
      {
        nombre: this.nombre().trim(),
        telefono: this.telefono().trim(),
        documento: this.documento().trim(),
        negocio: this.negocio().trim(),
        ciudad: this.ciudad().trim(),
        agenciaPreferida: this.agenciaPreferida()
      },
      this.editandoId()
    );
    this.mensaje.set(this.editandoId() ? 'Clienta actualizada correctamente.' : 'Nueva clienta registrada.');
    this.limpiarFormulario();
  }

  toggleActivo(id: string): void {
    this.store.toggleClienteActivo(id);
  }
}
