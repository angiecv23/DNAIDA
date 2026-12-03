import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';
import { EstadoPedidoProvincia } from '../../core/models/dnaida.models';

@Component({
  selector: 'app-pedido-provincia-form',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeader],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">PEDIDOS / PROVINCIA / {{ editId() ? editId() : 'NUEVO' }}</p>
        <app-page-header
          title="Pedido a provincia · Crear / editar"
          description="Pedidos desde 100 piezas, con destino, agencia y forma de pago."
          [showDivider]="false">
          <a routerLink="/pedidos-provinciales" class="dna-btn dna-btn-secondary">← Atrás</a>
        </app-page-header>
      </div>

      <section class="dna-columns">
        <div class="dna-col-stack">
          <article class="dna-card">
            <div class="card-head-row">
              <h2>Cliente</h2>
              <a routerLink="/clientes" class="dna-text-link">+ Registrar nueva clienta</a>
            </div>

            <div class="dna-field">
              <label for="pf-cliente">Elegir clienta registrada</label>
              <select id="pf-cliente" [ngModel]="clienteId()" (ngModelChange)="seleccionarCliente($event)">
                @for (c of store.clientes(); track c.id) {
                  <option [value]="c.id">
                    {{ c.nombre }}{{ c.negocio ? ' · ' + c.negocio : '' }} · {{ c.ciudad }}
                  </option>
                }
              </select>
            </div>

            <div class="dna-form-row">
              <div class="dna-field">
                <label for="pf-tel">Teléfono</label>
                <input id="pf-tel" type="text" [ngModel]="telefono()" (ngModelChange)="telefono.set($event)" />
              </div>
              <div class="dna-field">
                <label for="pf-dest">Ciudad de destino</label>
                <input id="pf-dest" type="text" [ngModel]="destino()" (ngModelChange)="destino.set($event)" />
              </div>
            </div>
          </article>

          <article class="dna-card">
            <h2>Artículo y producción</h2>

            <div class="dna-form-row">
              <div class="dna-field">
                <label for="pf-art">Artículo</label>
                <select id="pf-art" [ngModel]="articulo()" (ngModelChange)="articulo.set($event)">
                  @for (p of store.productos(); track p.codigo) {
                    <option [value]="p.nombre">{{ p.nombre }}</option>
                  }
                </select>
              </div>
              <div class="dna-field">
                <label for="pf-precio">Precio por pieza (S/)</label>
                <input id="pf-precio" type="number" step="0.5" [ngModel]="precioPorPieza()" (ngModelChange)="precioPorPieza.set(+$event)" />
              </div>
            </div>

            <div class="dna-form-row">
              <div class="dna-field">
                <label for="pf-rosa">Rosa · piezas</label>
                <input id="pf-rosa" type="number" min="0" step="10" [ngModel]="piezasRosa()" (ngModelChange)="piezasRosa.set(+$event)" />
              </div>
              <div class="dna-field">
                <label for="pf-cel">Celeste · piezas</label>
                <input id="pf-cel" type="number" min="0" step="10" [ngModel]="piezasCeleste()" (ngModelChange)="piezasCeleste.set(+$event)" />
              </div>
            </div>

            <div class="dna-form-row">
              <div class="dna-field">
                <label for="pf-taller">Taller</label>
                <select id="pf-taller" [ngModel]="taller()" (ngModelChange)="taller.set($event)">
                  <option value="Taller Rosita">Taller Rosita</option>
                  <option value="Taller Gamarra Sur">Taller Gamarra Sur</option>
                </select>
              </div>
              <div class="dna-field">
                <label for="pf-resp">Responsable</label>
                <input id="pf-resp" type="text" [ngModel]="responsable()" (ngModelChange)="responsable.set($event)" />
              </div>
            </div>

            <p [style.color]="cumpleCentenas() ? 'var(--color-success)' : 'var(--color-danger)'" style="font-weight: 700;">
              {{ cumpleCentenas()
                ? '✓ ' + piezasTotal() + ' piezas · cumple el mínimo y va por centenas'
                : '! ' + piezasTotal() + ' piezas · debe sumar múltiplos de 100 (100, 200, 300…)' }}
            </p>
          </article>

          <article class="dna-card">
            <h2>Envío y pago</h2>

            <div class="dna-form-row">
              <div class="dna-field">
                <label for="pf-ag">Agencia</label>
                <select id="pf-ag" [ngModel]="agencia()" (ngModelChange)="agencia.set($event)">
                  <option value="Shalom">Shalom</option>
                  <option value="Olva Courier">Olva Courier</option>
                  <option value="Marvisur">Marvisur</option>
                </select>
              </div>
              <div class="dna-field">
                <label for="pf-mod">Modalidad</label>
                <select id="pf-mod" [ngModel]="modalidad()" (ngModelChange)="modalidad.set($event)">
                  <option value="Recojo en agencia">Recojo en agencia</option>
                  <option value="Entrega a domicilio">Entrega a domicilio</option>
                </select>
              </div>
              <div class="dna-field">
                <label for="pf-pas">Pasaje (S/)</label>
                <input id="pf-pas" type="number" min="0" [ngModel]="pasaje()" (ngModelChange)="pasaje.set(+$event)" />
              </div>
            </div>

            <div class="dna-form-row">
              <div class="dna-field">
                <label for="pf-fp">Forma de pago</label>
                <select id="pf-fp" [ngModel]="formaPago()" (ngModelChange)="formaPago.set($event)">
                  <option value="Contra entrega">Contra entrega</option>
                  <option value="Adelantado">Adelantado</option>
                </select>
              </div>
              <div class="dna-field">
                <label for="pf-ad">Adelanto recibido (S/)</label>
                <input id="pf-ad" type="number" min="0" [ngModel]="adelanto()" (ngModelChange)="adelanto.set(+$event)" />
              </div>
            </div>

            <p class="dna-muted">
              Contra entrega: la clienta paga al recoger en la agencia y la agencia deposita el monto a la tienda.
            </p>
          </article>
        </div>

        <aside class="dna-col-stack">
          <article class="dna-card">
            <h2>Resumen del pedido</h2>

            <div class="dna-line">
              <span>{{ piezasTotal() }} × S/ {{ (Number(precioPorPieza()) || 0).toFixed(2) }}</span>
              <span>S/ {{ subtotalPrendas().toFixed(2) }}</span>
            </div>
            <div class="dna-line">
              <span>Pasaje</span>
              <span>S/ {{ (Number(pasaje()) || 0).toFixed(2) }}</span>
            </div>

            <div class="dna-summary-box">
              <span class="dna-muted">Total con envío</span>
              <strong style="font-size: 30px;">S/ {{ totalConEnvio().toFixed(2) }}</strong>
            </div>

            <div class="dna-line">
              <strong>{{ formaPago() === 'Contra entrega' ? 'A cobrar contra entrega' : 'Saldo pendiente' }}</strong>
              <strong>S/ {{ Math.max(0, totalConEnvio() - (Number(adelanto()) || 0)).toFixed(2) }}</strong>
            </div>

            <div class="dna-field">
              <label for="pf-est">Estado inicial</label>
              <select id="pf-est" [ngModel]="estadoInicial()" (ngModelChange)="estadoInicial.set($event)">
                <option value="Cotizado">Cotizado</option>
                <option value="Autorizado">Autorizado</option>
                <option value="Pagado">Pagado</option>
                <option value="Enviado">Enviado</option>
              </select>
            </div>

            @if (errorMensaje()) {
              <div class="dna-feedback dna-feedback-error">{{ errorMensaje() }}</div>
            }

            <button type="button" class="dna-btn dna-btn-primary dna-btn-full" (click)="guardar()">
              Guardar pedido
            </button>
            <a routerLink="/pedidos-provinciales" class="dna-btn dna-btn-secondary dna-btn-full">Cancelar</a>

            <p style="font-size: 13px; color: var(--color-danger);">
              Si las piezas no suman 100, 200, 300… el sistema no deja guardar.
            </p>
          </article>

          <article class="dna-card dna-card-accent">
            <h2>Registrar depósito</h2>
            <div class="dna-field">
              <label for="dep-monto">Monto cobrado al cliente (S/)</label>
              <input id="dep-monto" type="number" [ngModel]="depositoCobrado()" (ngModelChange)="depositoCobrado.set(+$event)" />
            </div>
            <div class="dna-field">
              <label for="dep-pas">Pasaje (S/)</label>
              <input id="dep-pas" type="number" [ngModel]="pasaje()" (ngModelChange)="pasaje.set(+$event)" />
            </div>
            <div class="dna-summary-box">
              <div class="dna-line">
                <strong>Llega a la cuenta</strong>
                <strong>S/ {{ Math.max(0, (Number(depositoCobrado()) || 0) - (Number(pasaje()) || 0)).toFixed(2) }}</strong>
              </div>
            </div>
            <div class="dna-form-row">
              <div class="dna-field">
                <label for="dep-fecha">Fecha del depósito</label>
                <input id="dep-fecha" type="date" [ngModel]="fechaDeposito()" (ngModelChange)="fechaDeposito.set($event)" />
              </div>
              <div class="dna-field">
                <label for="dep-op">N.º de operación</label>
                <input id="dep-op" type="text" [ngModel]="operacionDeposito()" (ngModelChange)="operacionDeposito.set($event)" placeholder="N.º de operación" />
              </div>
            </div>
            <label class="dna-btn dna-btn-secondary dna-btn-full">
              {{ voucherNombre() ? 'Voucher: ' + voucherNombre() : 'Subir foto del voucher' }}
              <input type="file" accept="image/*" hidden (change)="seleccionarVoucher($event)" />
            </label>
            <button type="button" class="dna-btn dna-btn-primary dna-btn-full" (click)="guardarDeposito()">
              Guardar depósito
            </button>
            @if (avisoDeposito()) {
              <div class="dna-feedback">{{ avisoDeposito() }}</div>
            }
            <p class="dna-muted">
              Completar cuando la agencia deposite. El pasaje se descuenta del monto cobrado; el pedido queda como Depositado.
            </p>
          </article>
        </aside>
      </section>
    </div>
  `,
  styles: [`
    .card-head-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  `]
})
export class PedidoProvinciaForm implements OnInit {
  readonly store = inject(DnaidaStoreService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  protected readonly Number = Number;
  protected readonly Math = Math;

  editId = signal<string | undefined>(undefined);
  clienteId = signal('CL-1');
  telefono = signal('987 654 321');
  destino = signal('Arequipa');
  articulo = signal('Body de algodón');
  precioPorPieza = signal(22);
  piezasRosa = signal(100);
  piezasCeleste = signal(100);
  taller = signal('Taller Rosita');
  responsable = signal('Carmen');
  agencia = signal('Shalom');
  modalidad = signal('Recojo en agencia');
  pasaje = signal(60);
  formaPago = signal<'Contra entrega' | 'Adelantado'>('Contra entrega');
  adelanto = signal(0);
  estadoInicial = signal<EstadoPedidoProvincia>('Cotizado');

  depositoCobrado = signal(4460);
  fechaDeposito = signal('');
  operacionDeposito = signal('');
  voucherNombre = signal('');
  errorMensaje = signal('');
  avisoDeposito = signal('');

  readonly piezasTotal = computed(() => (Number(this.piezasRosa()) || 0) + (Number(this.piezasCeleste()) || 0));
  readonly cumpleCentenas = computed(() => this.piezasTotal() >= 100 && this.piezasTotal() % 100 === 0);
  readonly subtotalPrendas = computed(() => this.piezasTotal() * (Number(this.precioPorPieza()) || 0));
  readonly totalConEnvio = computed(() => this.subtotalPrendas() + (Number(this.pasaje()) || 0));

  ngOnInit(): void {
    const cliParam = this.route.snapshot.queryParamMap.get('clienteId');
    if (cliParam) this.seleccionarCliente(cliParam);

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const existing = this.store.pedidosProvincia().find(p => p.id === id);
      if (existing) {
        this.editId.set(existing.id);
        this.clienteId.set(existing.clienteId);
        this.telefono.set(existing.clienteTelefono);
        this.destino.set(existing.destino);
        this.articulo.set(existing.articulo);
        this.precioPorPieza.set(existing.precioPorPieza);
        this.piezasRosa.set(existing.piezasRosa);
        this.piezasCeleste.set(existing.piezasCeleste);
        this.taller.set(existing.taller);
        this.responsable.set(existing.responsable);
        this.agencia.set(existing.agencia);
        this.modalidad.set(existing.modalidad);
        this.pasaje.set(existing.pasaje);
        this.formaPago.set(existing.formaPago);
        this.adelanto.set(existing.adelanto);
        this.estadoInicial.set(existing.estado);
        this.depositoCobrado.set(existing.totalConEnvio);
      }
    }
  }

  seleccionarCliente(id: string): void {
    this.clienteId.set(id);
    const cli = this.store.clientes().find(c => c.id === id);
    if (cli) {
      this.telefono.set(cli.telefono);
      this.destino.set(cli.ciudad);
      this.agencia.set(cli.agenciaPreferida);
    }
  }

  seleccionarVoucher(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.voucherNombre.set(file.name);
  }

  guardar(): void {
    if (!this.cumpleCentenas()) {
      this.errorMensaje.set('Las piezas deben sumar un múltiplo de 100 (mínimo 100 piezas).');
      return;
    }
    this.errorMensaje.set('');
    const cli = this.store.clientes().find(c => c.id === this.clienteId()) ?? this.store.clientes()[0];
    const guardado = this.store.guardarPedidoProvincia(
      {
        clienteId: cli.id,
        clienteNombre: cli.nombre,
        clienteTelefono: this.telefono(),
        negocio: cli.negocio,
        destino: this.destino(),
        articulo: this.articulo(),
        precioPorPieza: Number(this.precioPorPieza()) || 22,
        piezasRosa: Number(this.piezasRosa()) || 0,
        piezasCeleste: Number(this.piezasCeleste()) || 0,
        piezasTotal: this.piezasTotal(),
        taller: this.taller(),
        responsable: this.responsable(),
        agencia: this.agencia(),
        modalidad: this.modalidad(),
        pasaje: Number(this.pasaje()) || 0,
        formaPago: this.formaPago(),
        adelanto: Number(this.adelanto()) || 0,
        totalConEnvio: this.totalConEnvio(),
        estado: this.estadoInicial()
      },
      this.editId()
    );
    this.router.navigate(['/pedidos-provinciales', guardado.id]);
  }

  guardarDeposito(): void {
    if (this.editId()) {
      this.store.actualizarEstadoPedido(
        this.editId()!,
        'Depositado',
        this.fechaDeposito() || '16/11 · Hoy',
        `Depósito confirmado · Op. ${this.operacionDeposito() || 'S/N'}`
      );
    }
    this.avisoDeposito.set('Depósito registrado correctamente.');
  }
}
