import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [],
  templateUrl: './alert.html',
  styleUrl: './alert.scss'
})
export class AlertComponent {
  @Input() variant: 'success' | 'warning' | 'danger' | 'info' = 'info';
  @Input() title = '';
}