import {Component, computed, signal} from '@angular/core';
import {form, FormField, FormRoot, minLength, required} from '@angular/forms/signals';
import {RouterLink} from '@angular/router';

type forumCreate = {
  title: string;
  description: string;
};

const DEFAULT_PICTURE = "/forums/default-forum-picture.svg";
const DEFAULT_BANNER = "/forums/default-banner.svg";

@Component({
  imports: [FormField, FormRoot, RouterLink],
  selector: 'app-create-forum',
  styleUrl: './create-forum.css',
  templateUrl: './create-forum.html',
})

export class CreateForum {

  forum = signal<forumCreate>({ title: "", description: "" });
  forumLink = signal<string | null>(localStorage.getItem("backLink"));

  forumForm = form(
    this.forum,
    (path) => {
      required(path.title, { message: 'Le titre est obligatoire.' });
      minLength(path.title, 5, { message: '5 caractères au moins.' });
      required(path.description, { message: 'La description est obligatoire.' });
      minLength(path.description, 15, { message: '15 caractères au moins.' });
    },
  )

  forumPicture = signal<string | undefined>(undefined);
  forumBanner = signal<string | undefined>(undefined);

  // Image choisie par l'utilisateur, sinon image par défaut
  previewPicture = computed(() => this.forumPicture() ?? DEFAULT_PICTURE);
  previewBanner = computed(() => this.forumBanner() ?? DEFAULT_BANNER);

  // Texte saisi sans les espaces autour ; chaîne vide si rien n'est saisi
  previewName = computed(() => this.forum().title.trim());
  previewDescription = computed(() => this.forum().description.trim());

  chooseImage(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    const input = event.target;
    const file = input.files?.[0];

    const formerLocation = this.forumPicture();
    if (formerLocation) {
      URL.revokeObjectURL(formerLocation);
    }

    if (!file) {
      this.forumPicture.set(undefined);
      return;
    }

    // TODO : vérifier format et taille (règles à fixer par l'équipe)
    //        en cas de refus : message d'erreur, forumPicture.set(undefined), return

    this.forumPicture.set(URL.createObjectURL(file));
  }

  chooseBanner(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    const input = event.target;
    const file = input.files?.[0];

    const formerLocation = this.forumBanner();
    if (formerLocation) {
      URL.revokeObjectURL(formerLocation);
    }

    if (!file) {
      this.forumBanner.set(undefined);
      return;
    }

    // TODO : vérifier format et taille (règles à fixer par l'équipe)
    //        en cas de refus : message d'erreur, forumPicture.set(undefined), return

    this.forumBanner.set(URL.createObjectURL(file));
  }
}
