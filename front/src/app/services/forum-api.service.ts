import { Service, signal } from '@angular/core';
import { Forum } from '../models/model';

@Service()
export class ForumApiService {

    private readonly url = "/donnees.json"

    forums = signal<Forum[]>([]);
    status = signal<"loading"|"error"|"ready">("loading");

    constructor(){
        this.load();
    }


  /** Équivalent de firstValueFrom(http.get()) : résout avec un Forum valide, ou rejette. */
  private async fetchForum(): Promise<Forum[]> {
    const response = await fetch(this.url); // rejette si erreur réseau

    if (!response.ok) {
      throw new Error(`Chargement impossible : statut HTTP ${response.status}`);
    }
    const data = await response.json(); // rejette si le JSON est invalide
    return data; // ici, TypeScript sait que data est un Forum
  }

  async load(): Promise<Forum[]> {
    this.status.set('loading');
    try {
      const forum = await this.fetchForum();
      this.forums.set(forum);
      this.status.set('ready');
      return this.forums();
    } catch (error) {
      console.error(error);
      this.status.set('error');
      return [];
    }
  }
}