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

## 6. Tester

Dans un spec, on injecte le service et on lit la liste. On coupe `console.error`, car chaque erreur y est écrite.

```ts
vi.spyOn(console, 'error').mockImplementation(() => undefined);
const errorService = TestBed.inject(ErrorService);

// ... action testée ...

expect(errorService.messageFor(SUMMARY_SCOPE)).toBe('La synthèse n\'a pas pu être chargée.');
expect(errorService.forScope(SUMMARY_SCOPE).length).toBe(1);
expect(console.error).toHaveBeenCalledWith('[summary] Erreur : La synthèse reçue est illisible.');
```

Provoquer les cas en local (carte Synthèse) :

- **Échec HTTP (404)** : le mock `/mock/ai-response-debate-<id>.json` (dossier `front/public/mock/`) n'existe pas pour l'`id` demandé. Actuellement, il n'existe que pour les ids `1` et `16` : tous les autres ids donnent un 404.
- **Réponse illisible** : remplacer le contenu d'un mock existant (par exemple `front/public/mock/ai-response-debate-1.json`) par celui de l'un des fichiers de `front/public/mock/error-service/error-input/` : `ai-response-invalid-json.json`, `ai-response-summary-missing.json`, `ai-response-summary-not-text.json`.

## 7. À faire / à ne pas faire

- [x] Passer par `report()` (ou `raise()`) pour toute erreur visible par l'utilisateur.
- [x] Écrire le message utilisateur en français, clair, sans jargon technique.
- [x] Un scope par zone d'écran, déclaré en constante exportée.
- [x] Appeler `clear(scope)` avant de relancer l'action.
- [x] Typer les réponses réseau en `unknown` puis vérifier avec un type guard (comme `isSummary`).
- [ ] Ne pas afficher soi-même les détails techniques : ils restent en console.
- [ ] Ne pas utiliser `any`, ni `as` pour forcer le type d'une réponse réseau.
- [ ] Ne pas passer les erreurs de saisie de formulaire par ce service : chaque champ les gère.
- [ ] Ne pas mettre `[closable]="false"` sans retirer l'erreur côté code.
