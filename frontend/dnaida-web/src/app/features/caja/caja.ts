import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { TipoEgreso } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-caja',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader, Badge],
  templateUrl: './caja.html',
  styleUrl: './caja.scss'
})
export class Caja {
  readonly store = inject(DnaidaStoreService);

  readonly ventasEfectivo = 331.0;
  readonly ventasYape = 200.0;

  efectivoContado = signal(330.0);
  yapeVerificado = signal(200.0);
  motivoDiferencia = signal('Vuelto entregado de más en una venta');
  errorCierre = signal('');
  cierreConfirmado = signal(false);

  readonly aperturaMasEfectivo = computed(
    () => this.store.montoApertura() + this.ventasEfectivo
  );

  readonly efectivoEsperado = computed(
    () => this.aperturaMasEfectivo() - this.store.egresosHoyTotal()
  );

  readonly totalEsperado = computed(
    () => this.efectivoEsperado() + this.ventasYape
  );

  readonly diferenciaEfectivo = computed(
    () => Number(this.efectivoContado()) - this.efectivoEsperado()
  );

  readonly diferenciaYape = computed(
    () => Number(this.yapeVerificado()) - this.ventasYape
  );

  readonly totalContado = computed(
    () => Number(this.efectivoContado()) + Number(this.yapeVerificado())
  );

  readonly diferenciaTotal = computed(
    () => this.totalContado() - this.totalEsperado()
  );

  badgeConcepto(concepto: TipoEgreso): 'info' | 'purple' | 'warning' | 'neutral' {
    switch (concepto) {
      case 'Luz': return 'info';
      case 'Taller': return 'purple';
      case 'Gas': return 'warning';
      default: return 'neutral';
    }
  }

  formatoConSigno(valor: number): string {
    if (valor > 0) return `+ S/ ${valor.toFixed(2)}`;
    if (valor < 0) return `− S/ ${Math.abs(valor).toFixed(2)}`;
    return 'S/ 0.00';
  }

  cerrarCaja(): void {
    if (this.diferenciaTotal() !== 0 && !this.motivoDiferencia().trim()) {
      this.errorCierre.set('Es obligatorio registrar el motivo si existe sobrante o faltante.');
      return;
    }
    this.errorCierre.set('');
    this.store.cerrarCaja(
      Number(this.efectivoContado()),
      Number(this.yapeVerificado()),
      this.motivoDiferencia().trim() || undefined
    );
    this.cierreConfirmado.set(true);
  }
}
