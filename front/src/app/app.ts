import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SummaryCard } from './components/summary-card/summary-card';

@Component({
  imports: [RouterOutlet, SummaryCard],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('front');
}
