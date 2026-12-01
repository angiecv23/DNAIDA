import { Component } from '@angular/core';
import { Button } from './shared/components/button/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Button],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}