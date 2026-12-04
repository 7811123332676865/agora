import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ErrorList } from './components/error-list/error-list';
import { SummaryCard } from './components/summary-card/summary-card';

@Component({
  imports: [RouterOutlet, ErrorList, SummaryCard],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('front');
}
