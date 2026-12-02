import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ForumApiService } from './services/forum-api.service';
import { DebateList } from './components/debate-list/debate-list';

@Component({
  imports: [RouterOutlet,DebateList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('front');
}
