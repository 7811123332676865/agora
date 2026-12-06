import { Component, signal } from '@angular/core';
import { Forum } from '../../models/forum.model';
import { FormRoot, FormField, form, minLength, required } from '@angular/forms/signals';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';



type searchCreate = {
  title: string;
  description: string;
}

@Component({
  imports: [FormField,FormRoot, RouterLink],
  selector: 'app-create-forum',
  styleUrl: './create-forum.css',
  templateUrl: './create-forum.html',
})

export class CreateForum {
search = signal<searchCreate>({title:"",description:""});

searchForm = form(
    this.search,
    (path) => {
      required(path.title, { message: 'Le titre est obligatoire.' });
      minLength(path.title, 5, { message: '5 caractères au moins.' });
      required(path.description, { message: 'La description est obligatoire.' });
      minLength(path.description, 15, { message: '15 caractères au moins.' });
    },
  )

searchPicture= signal<string|undefined>(undefined);
searchBanner= signal<string|undefined>(undefined);

chooseImage(event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) {
    return;
  }
  const input = event.target;
  const fichier = input.files?.[0];

  const ancienneAdresse = this.searchPicture();
  if (ancienneAdresse) {
    URL.revokeObjectURL(ancienneAdresse);
  }

  if (!fichier) {
    this.searchPicture.set(undefined);
    return;
  }

  // TODO : vérifier format et taille (règles à fixer par l'équipe)
  //        en cas de refus : message d'erreur, searchPicture.set(undefined), return

  this.searchPicture.set(URL.createObjectURL(fichier));
}

chooseBanner(event: Event): void {
  if (!(event.target instanceof HTMLInputElement)) {
    return;
  }
  const input = event.target;
  const fichier = input.files?.[0];

  const ancienneAdresse = this.searchBanner();
  if (ancienneAdresse) {
    URL.revokeObjectURL(ancienneAdresse);
  }

  if (!fichier) {
    this.searchBanner.set(undefined);
    return;
  }

  // TODO : vérifier format et taille (règles à fixer par l'équipe)
  //        en cas de refus : message d'erreur, searchPicture.set(undefined), return

  this.searchBanner.set(URL.createObjectURL(fichier));
}



}