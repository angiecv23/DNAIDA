import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Pagination } from '../pagination/pagination';

export interface TableColumn {
  key: string;
  label: string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [Pagination],
  templateUrl: './table.html',
  styleUrl: './table.scss'
})
export class Table implements OnChanges {
  @Input() columns: TableColumn[] = [];
  @Input() rows: Record<string, string | number | null | undefined>[] = [];
  @Input() emptyMessage = 'No hay registros disponibles';
  @Input() pageSize = 5;

  currentPage = 1;

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.rows.length / this.pageSize));
  }

  get visibleRows(): Record<string, string | number | null | undefined>[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.rows.slice(start, start + this.pageSize);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['rows'] || changes['pageSize']) {
      this.currentPage = 1;
    }
  }

  changePage(page: number): void {
    this.currentPage = page;
  }
}
