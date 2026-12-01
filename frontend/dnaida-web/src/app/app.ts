import { Component } from '@angular/core';
import { Button } from './shared/components/button/button';
import { Badge } from './shared/components/badge/badge';
import { AppInput } from './shared/components/input/input';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Button, Badge, AppInput],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {}