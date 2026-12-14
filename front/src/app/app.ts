import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ErrorList } from './components/error-list/error-list';

@Component({
  imports: [RouterOutlet, ErrorList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
