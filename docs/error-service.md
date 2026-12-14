# ErrorService : guide d'utilisation

## 1. À quoi sert le service

`ErrorService` est le seul endroit où l'on signale une erreur destinée à l'utilisateur.

- Une erreur signalée est rangée dans une liste, avec un **scope** (la zone de l'écran concernée).
- Le composant `<app-error-list>` affiche les erreurs d'un scope, **une à la fois**.
- L'utilisateur ne voit que le message en français. Les détails techniques vont **uniquement dans la console**, sur une ligne : `[scope] Erreur : message · Détail : détail`.
- Une même erreur n'est jamais enregistrée deux fois. Deux erreurs du même scope avec le même message n'en font qu'une à l'écran.
- `GlobalErrorHandler` reporte automatiquement les erreurs non attrapées dans le scope global.

Fichiers : `services/error.service.ts`, `models/app-error.ts`, `components/error-list/`.

## 2. Signaler une erreur

```ts
report(error: unknown, scope: string, message?: string): void
```

- `error` : l'erreur attrapée (`catch`), ou directement une chaîne.
- `scope` : où l'afficher. **Obligatoire** : `GLOBAL_SCOPE` pour une erreur globale, sinon la constante du scope local. Une valeur par défaut envoyait en silence une erreur locale oubliée vers le bandeau global ; désormais, l'oublier est une erreur de compilation.
- `message` : texte pour l'utilisateur. Il remplace le texte déduit de l'erreur.

Sans `message`, le texte est choisi ainsi : code HTTP connu (0, 401, 403, 404, 5xx) traduit en français, chaîne passée telle quelle, sinon « Une erreur inattendue est survenue. ». Le message technique d'une `Error` n'est jamais affiché.

Il existe aussi `raise(message, scope)` (scope obligatoire, pour la même raison) : il enregistre puis lève l'erreur (remplace `throw new Error(...)`).

Exemple tiré de `summary.service.ts` :

```ts
try {
  const body = await firstValueFrom(this.http.get<unknown>(summaryUrl(debateId)));
  if (!isSummary(body)) {
    // Réponse reçue mais illisible : on signale sans lever d'erreur.
    this.errors.report('La synthèse reçue est illisible.', SUMMARY_SCOPE);
    return;
  }
  this.summary.set(body);
} catch (error) {
  // Échec HTTP : message en français, détail technique en console.
  this.errors.report(error, SUMMARY_SCOPE, "La synthèse n'a pas pu être chargée.");
}
```

## 3. Les scopes

Un scope relie une erreur à une zone de l'écran. Chaque zone n'affiche que ses erreurs.

- **Global** : `GLOBAL_SCOPE` (`'global'`, dans `models/app-error.ts`). Il faut le passer explicitement à `report()` et `raise()` ; seul `<app-error-list>` l'utilise par défaut.
- **Local** : une constante exportée, déclarée dans le service concerné.

```ts
/** Scope des erreurs de la carte Synthèse dans ErrorService. */
export const SUMMARY_SCOPE = 'summary';
```

Ne réécrivez pas la chaîne à la main ailleurs : importez la constante.

## 4. Afficher les erreurs

`<app-error-list>` a deux entrées :

| Entrée | Défaut | Rôle |
|---|---|---|
| `scope` | `GLOBAL_SCOPE` | Scope à afficher |
| `closable` | `true` | Affiche le bouton « Fermer » |

Global (`app.html`) :

```html
<app-error-list scope="global" />
```

Local (`summary-card.html`, avec `protected readonly summaryScope = SUMMARY_SCOPE;` dans le composant) :

```html
<app-error-list [scope]="summaryScope" />
```

Le composant affiche « Erreur : message ». Si plusieurs erreurs attendent, un compteur « 1 sur N » apparaît.

## 5. Effacer et fermer

- `clear(scope)` : retire toutes les erreurs d'un scope. À appeler avant de relancer une action (`this.errors.clear(SUMMARY_SCOPE)` au début de `getSummary`).
- `dismiss(id)` : retire une erreur précise. Le bouton « Fermer » l'appelle.
- Lire : `forScope(scope)` (liste), `messageFor(scope)` (premier message ou `null`), `errors()` (signal de toutes les erreurs).

Attention avec `[closable]="false"` : le composant ne ferme rien. L'appelant doit retirer l'erreur lui-même (`clear` ou `dismiss`). Sinon la première erreur reste affichée et les suivantes attendent derrière.

Cas réel dans `summary-card.html`, quand il n'y a pas de synthèse à afficher (branche `@else if (error() && !loading())`). La carte garde son en-tête (titre « Synthèse », badge « Générée par IA », chevron), avec en plus le badge « Analyse indisponible » (bordure rouge). Son corps ne contient que l'erreur :

```html
<div id="summary-body" class="summary-body" [hidden]="!expanded()">
  <app-error-list [scope]="summaryScope" [closable]="false" />
</div>
```

L'erreur est le seul contenu de la carte : la fermer laisserait une carte vide. Le chevron replie et déplie la carte comme d'habitude. `SummaryService.getSummary` appelle `clear(SUMMARY_SCOPE)` à chaque chargement, donc l'erreur disparaît au chargement suivant.

La carte signale aussi elle-même deux messages dans le scope `summary` (constantes exportées de `summary-card.ts`). Ceux-là restent fermables, car la carte a encore du contenu à montrer :

- `FORMAT_NOTICE` : le format de la synthèse est refusé par le parser ; le Markdown brut s'affiche sous le message.
- `NO_STANCE_MESSAGE` : la synthèse n'a aucun argument pour ni contre.

## 6. Exemples de code

### Brancher le gestionnaire global (`app.config.ts`)

```ts
import { ErrorHandler } from '@angular/core';
import { GlobalErrorHandler } from './errors/global-error-handler';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    // ...
  ],
};
```

Toute erreur non attrapée (promesses rejetées comprises) part alors dans `GLOBAL_SCOPE`, affichée par `<app-error-list scope="global" />` dans `app.html`.

### Créer un scope local pour une nouvelle zone

Exemple pour une liste de forums (noms donnés à titre d'illustration) :

```ts
// forum.service.ts
/** Scope des erreurs de la liste des forums dans ErrorService. */
export const FORUM_SCOPE = 'forum';

@Service()
export class ForumService {
  private readonly http = inject(HttpClient);
  private readonly errors = inject(ErrorService);

  readonly forums = signal<readonly Forum[]>([]);

  async load(): Promise<void> {
    this.errors.clear(FORUM_SCOPE);
    try {
      const body = await firstValueFrom(this.http.get<unknown>('/mock/forums.json'));
      if (!isForumList(body)) {
        this.errors.report('La liste des forums est illisible.', FORUM_SCOPE);
        return;
      }
      this.forums.set(body);
    } catch (error) {
      // Sans message : le texte suit le code HTTP (404 → « Ressource introuvable. »).
      this.errors.report(error, FORUM_SCOPE);
    }
  }
}
```

```ts
// forum-view.ts
@Component({
  selector: 'app-forum-view',
  imports: [ErrorList],
  templateUrl: './forum-view.html',
})
export class ForumView {
  protected readonly forumScope = FORUM_SCOPE;
}
```

```html
<!-- forum-view.html -->
<app-error-list [scope]="forumScope" />
```

### Lever une erreur avec `raise()`

À la place de `throw new Error(...)`, quand le code ne peut pas continuer :

```ts
const debate = this.debates().find((item) => item.publicationId === id);
if (!debate) {
  // Enregistre « Débat introuvable. » dans le scope, puis lève l'erreur.
  this.errors.raise('Débat introuvable.', DEBATE_SCOPE);
}
```

L'erreur levée remonte ensuite jusqu'à `GlobalErrorHandler`, qui ne l'enregistre pas une seconde fois.

### Lire l'erreur d'un scope dans un composant (`summary-card.ts`)

```ts
private readonly errorService = inject(ErrorService);
readonly error = computed(() => this.errorService.messageFor(SUMMARY_SCOPE));
```

```html
@if (summary() && !loading()) {
  <!-- carte normale -->
} @else if (error() && !loading()) {
  <!-- carte en échec : badge « Analyse indisponible » et erreur non fermable -->
}
```

### Signaler depuis un composant (`summary-card.ts`)

Un composant peut aussi signaler un message dans le scope de son service, par exemple dans un `effect` :

```ts
effect(() => {
  if (this.summary() && this.parsed() === null) {
    this.errorService.report(FORMAT_NOTICE, SUMMARY_SCOPE);
  } else if (this.hasNoStanceArguments()) {
    this.errorService.report(NO_STANCE_MESSAGE, SUMMARY_SCOPE);
  }
});
```

Pas de doublon : `getSummary()` vide le scope à chaque chargement, et deux messages identiques du même scope n'en font qu'un à l'écran.

### Retirer une erreur non fermable

Avec `[closable]="false"`, c'est au code de retirer l'erreur :

```ts
// Au prochain essai : toutes les erreurs du scope disparaissent.
this.errors.clear(SUMMARY_SCOPE);

// Ou une erreur précise, par son id :
const first = this.errors.forScope(SUMMARY_SCOPE)[0];
if (first) {
  this.errors.dismiss(first.id);
}
```
