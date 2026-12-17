import {Component, effect, inject, signal} from '@angular/core';
import {debounce, form, FormField, FormRoot, minLength, required} from '@angular/forms/signals';
import {Forum} from '../../models/forum.model';
import {RouterLink} from '@angular/router';
import {ForumApiService} from '../../services/forum-api.service';

type debateCreate = {
  title: string;
  description: string;
  searchedForumId: Forum['forumId'];
  currentForumId: Forum['forumId'];
};

@Component({
  imports: [
    FormRoot,
    FormField,
    RouterLink
  ],
  selector: 'app-create-debate',
  styleUrl: './create-debate.css',
  templateUrl: './create-debate.html',
})
export class CreateDebate {
  debate = signal<debateCreate>({searchedForumId: "", currentForumId:"", title: "", description: "" });

  matchingForums = signal<Forum[]>([]);
  currentForum = signal<Forum | undefined>(undefined);

  backLink = signal<string | null>(localStorage.getItem("backLink"));

  forumApi = inject(ForumApiService);
  debatePictures = signal<string[]>([]);

  debateForm = form(
    this.debate,
    (path) => {
      debounce(path.searchedForumId, 2500);
      required(path.currentForumId, { message: 'Le forum de publication est obligatoire.' });
      required(path.title, { message: 'Le titre est obligatoire.' });
      minLength(path.title, 5, { message: '5 caractères au moins.' });
      required(path.description, { message: 'La description est obligatoire.' });
      minLength(path.description, 15, { message: '15 caractères au moins.' });
    },
  )

  // chooseImage(event: Event): void {
  //   if (!(event.target instanceof HTMLInputElement)) {
  //     return;
  //   }
  //   const input = event.target;
  //   const file = input.files?.[0];
  //
  //   if (!file) {
  //     this.debatePictures.update((value) => value.splice(0,-1));
  //     return;
  //   }
  //
  //   // TODO : vérifier format et taille (règles à fixer par l'équipe)
  //   //        en cas de refus : message d'erreur, debatePicture.set(undefined), return
  //
  //   this.debatePictures.update((value) => [...value, (URL.createObjectURL(file))]);
  // }

  protected clearCurrentForum(): void
  {
    this.currentForum.set(undefined);
    this.debate.update((value) => ({...value, currentForumId: ""}));
  }

  private readonly currentForumEffect = effect( () => {
    const forumId = this.debateForm.searchedForumId().value();
    this.updateMatchingForums(forumId);
  });

  //TODO Chercher par titre plutôt que par ID
  async updateMatchingForums(partialForumId : Forum['forumId'])
  {
    if(partialForumId.length > 0)
    {
      this.matchingForums.set((await this.forumApi.getAllStartingWith(partialForumId)));
    }
    else
    {
      this.matchingForums.set([]);
    }
  }

  async updateCurrentForum(forumId: Forum['forumId'])
  {
    if(forumId)
    {
      const selectedForum = await this.forumApi.getById(forumId);
      if(selectedForum)
      {
        this.currentForum.set(selectedForum);
        this.debate.update((value) =>
          ({...value, searchedForumId: "", currentForumId: selectedForum.forumId}));
        this.matchingForums.set([]);
      }
    }
  }

  async ngOnInit()
  {
    const forumId = localStorage.getItem("newDebateForumId");
    const debateTitle = localStorage.getItem("newDebateTitle")
    if(forumId)
    {
      await this.updateCurrentForum(forumId);
    }
    if(debateTitle)
    {
      this.debate.update((value) => ({...value, title: debateTitle}));
    }
    localStorage.removeItem("newDebateForumId");
    localStorage.removeItem("newDebateTitle");
  }
}
