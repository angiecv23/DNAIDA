import { Component } from '@angular/core';
import { Button } from './shared/components/button/button';
import { Badge } from './shared/components/badge/badge';
import { AppInput } from './shared/components/app-input/input';
import { AlertComponent } from './shared/components/alert/alert';
import { TableComponent, TableColumn } from './shared/components/table/table';
import { SearchInputComponent } from './shared/components/search-input/search-input';
import { PaginationComponent } from './shared/components/pagination/pagination';
import { EmptyState } from './shared/components/empty-state/empty-state';
import { Loading } from './shared/components/loading/loading'; 
import { ConfirmDialog } from './shared/components/confirm-dialog/confirm-dialog';
import { PageHeader } from './shared/components/page-header/page-header';
import { Modal } from './shared/components/modal/modal';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    Button,
    Badge,
    AppInput,
    AlertComponent,
    TableComponent,
    SearchInputComponent,
    PaginationComponent,
    EmptyState,
    Loading,
    ConfirmDialog,
    PageHeader,
    Modal
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  productColumns: TableColumn[] = [
    { key: 'codigo', label: 'Código' },
    { key: 'producto', label: 'Producto' },
    { key: 'categoria', label: 'Categoría' },
    { key: 'precio', label: 'Precio' },
    { key: 'stock', label: 'Stock' }
  ];
  // 
  productRows: Record<string, string | number>[] = [
    {
      codigo: 'PR001',
      producto: 'Conjunto para bebé',
      categoria: 'Conjuntos',
      precio: 'S/ 35.00',
      stock: 45
    },
    {
      codigo: 'PR002',
      producto: 'Pijama infantil',
      categoria: 'Pijamas',
      precio: 'S/ 28.00',
      stock: 12
    },
    {
      codigo: 'PR003',
      producto: 'Body de algodón',
      categoria: 'Bodies',
      precio: 'S/ 18.00',
      stock: 0
    }
  ];
  // 
  currentPage = 1;
  totalPages = 5;
  changePage(page: number): void {
    this.currentPage = page;
  }
  //  
  showConfirmDialog = false;
  dialogResult = '';
  openConfirmDialog(): void {
    this.showConfirmDialog = true;
  }
  confirmAction(): void {
    this.dialogResult = 'Has confirmado la operación.';
    this.showConfirmDialog = false;
  }
  cancelAction(): void {
    this.dialogResult = 'Has cancelado la operación.';
    this.showConfirmDialog = false;
  }
  // 
  showModal = false;
  openModal(): void {
    this.showModal = true;
  }
  closeModal(): void {
    this.showModal = false;
  }
}