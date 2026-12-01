import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss'
})
export class EmptyState {
  @Input() title = 'No hay información disponible';
  @Input() message = 'Todavía no existen registros para mostrar.';
  @Input() actionLabel = '';

  @Output() action = new EventEmitter<void>();
}