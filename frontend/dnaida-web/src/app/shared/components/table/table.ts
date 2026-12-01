import { Component, Input } from '@angular/core';

export interface TableColumn {
  key: string;
  label: string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [],
  templateUrl: './table.html',
  styleUrl: './table.scss'
})
export class TableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() rows: Record<string, string | number>[] = [];
  @Input() emptyMessage = 'No hay registros disponibles';
}