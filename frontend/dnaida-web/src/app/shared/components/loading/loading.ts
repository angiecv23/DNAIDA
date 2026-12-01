import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [],
  templateUrl: './loading.html',
  styleUrl: './loading.scss'
})
export class Loading {
  @Input() message = 'Cargando información...';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
}