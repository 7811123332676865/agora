import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';
import { SideNavbar } from '../side-navbar/side-navbar';

/** Coque des pages applicatives (forums, profil, paramètres). Les pages d'auth restent hors de ce layout. */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Footer, SideNavbar],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout {}
