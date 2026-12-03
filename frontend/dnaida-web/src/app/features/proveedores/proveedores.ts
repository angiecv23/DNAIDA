import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { Proveedor } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [FormsModule, PageHeader, Badge],
  templateUrl: './proveedores.html',
  styleUrl: './proveedores.scss'
})
export class Proveedores {
  readonly store = inject(DnaidaStoreService);

  editandoId = signal<string | undefined>(undefined);
  nombre = signal('');
  ruc = signal('');
  material = signal('');
  contactoTelefono = signal('');
  mensaje = signal('');

  editar(prov: Proveedor): void {
    this.editandoId.set(prov.id);
    this.nombre.set(prov.nombre);
    this.ruc.set(prov.ruc);
    this.material.set(`${prov.material} · ${prov.precioReferencia}`);
    this.contactoTelefono.set(`${prov.contacto} · ${prov.telefono}`);
    this.mensaje.set('');
  }

  limpiar(): void {
    this.editandoId.set(undefined);
    this.nombre.set('');
    this.ruc.set('');
    this.material.set('');
    this.contactoTelefono.set('');
  }

  guardar(): void {
    if (!this.nombre().trim() || !this.material().trim()) {
      this.mensaje.set('Ingresa el nombre del proveedor y el material que vende.');
      return;
    }
    const [mat, precio] = this.material().split('·').map(s => s.trim());
    const [contacto, telefono] = this.contactoTelefono().split('·').map(s => s.trim());

    this.store.guardarProveedor(
      {
        nombre: this.nombre().trim(),
        ruc: this.ruc().trim(),
        material: mat || this.material().trim(),
        precioReferencia: precio || 'Por cotizar',
        contacto: contacto || 'Contacto',
        telefono: telefono || ''
      },
      this.editandoId()
    );
    this.mensaje.set(this.editandoId() ? 'Proveedor actualizado.' : 'Nuevo proveedor registrado.');
    this.limpiar();
  }

  toggleActivo(id: string): void {
    this.store.toggleProveedorActivo(id);
  }
}
