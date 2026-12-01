import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [],
  templateUrl: './search-input.html',
  styleUrl: './search-input.scss'
})
export class SearchInputComponent {
  @Input() placeholder = 'Buscar...';
  @Input() value = '';

  @Output() searchChange = new EventEmitter<string>();

  onSearch(event: Event): void {
    const element = event.target as HTMLInputElement;
    this.searchChange.emit(element.value);
  }
}