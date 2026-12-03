import { Component } from '@angular/core';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">EQUIPO / USUARIOS</p>
        <app-page-header
          title="Equipo de D'Naida"
          description="Personal autorizado para ventas, caja y coordinación con talleres."
          [showDivider]="false" />
      </div>

      <article class="dna-card">
        <div class="dna-table-wrap">
          <table>
            <thead>
              <tr>
                <th>NOMBRE</th>
                <th>USUARIO</th>
                <th>ROL</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              @for (u of equipo; track u.usuario) {
                <tr>
                  <td><strong>{{ u.nombre }}</strong></td>
                  <td>{{ u.usuario }}</td>
                  <td>{{ u.rol }}</td>
                  <td><app-badge variant="success">Activo</app-badge></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>
    </div>
  `
})
export class Usuarios {
  readonly equipo = [
    { nombre: 'Naida', usuario: 'naida', rol: 'Administradora' },
    { nombre: 'Carmen', usuario: 'carmen', rol: 'Coordinadora de taller' }
  ];
}
