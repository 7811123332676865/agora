import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ForumApiService } from './services/forum-api.service';
import { DebateList } from './components/debate-list/debate-list';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { SideNavbar } from './components/side-navbar/side-navbar';

@Component({
  imports: [RouterOutlet,DebateList, Header, Footer, SideNavbar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('front');
}
