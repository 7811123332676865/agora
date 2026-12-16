import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ErrorList } from './components/error-list/error-list';
import { ThemeService } from './services/theme.service';

@Component({
  imports: [RouterOutlet, ErrorList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly theme = inject(ThemeService);
}
