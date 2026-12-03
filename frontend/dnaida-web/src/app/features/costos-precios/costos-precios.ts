import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { EstructuraCosto } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-costos-precios',
  standalone: true,
  imports: [RouterLink, PageHeader],
  templateUrl: './costos-precios.html',
  styleUrl: './costos-precios.scss'
})
export class CostosPrecios {
  readonly store = inject(DnaidaStoreService);

  costoTotal(item: EstructuraCosto): number {
    return item.tela + item.hilo + item.taller + item.otros;
  }

  utilidadDocena(item: EstructuraCosto): number {
    return item.precio2 - this.costoTotal(item);
  }
}
