import { Component } from '@angular/core';

@Component({
  selector: 'app-auth-layout',
  // Écran assez grand : le gabarit prend toute la hauteur et seule la colonne du formulaire défile.
  host: { class: 'flex min-h-dvh flex-col fit:h-dvh fit:min-h-0' },
  templateUrl: './auth-layout.html',
})
export class AuthLayout {}
