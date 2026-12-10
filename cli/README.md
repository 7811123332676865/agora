# 🦉 `ag` : le CLI Git d'Agora

Un seul outil interactif pour les opérations Git du quotidien, qui suit le flux de branches du projet :

```
feat/… fix/… chore/… (etc.)  →  develop  →  staging  →  main
hotfix/…                     →  develop | staging | main
```

## Installation (une seule fois)

Prérequis : **Node.js ≥ 20** (déjà là pour Angular) et **Git**.

```bash
cd cli
npm install
npm link        # rend la commande `ag` disponible partout
```

### Premier lancement

Tape `ag`, de n'importe où : quelques vérifications rapides, et seuls les problèmes s'affichent. Si tout va bien, tu vois juste « Tout est prêt ».

1. **Git** installé et assez récent (≥ 2.26). Ce n'est pas toujours le cas même avec le projet cloné : GitHub Desktop, par exemple, garde son propre Git, invisible pour le terminal.
2. **Dossier du projet** : rien à faire, `ag` est installé depuis `Agora/cli`, il sait donc où est le projet. Il n'est demandé que si on ne le trouve pas (`~` accepté). Il est retenu : ensuite, `ag` fonctionne depuis n'importe quel dossier.
3. **Identité Git** (nom, e-mail) : demandée seulement si Git ne la connaît pas encore.
4. **Accès à GitHub** : `ag` teste la connexion avec ta configuration Git existante, sans rien te demander.
5. **CLI GitHub (`gh`)**, utile seulement pour `ag pr` et `ag review` : `ag` propose de l'installer (Homebrew sur macOS, winget sur Windows) puis de te connecter via le navigateur. Tu peux dire « plus tard » : elle te sera reproposée au premier `ag pr` / `ag review`.

`ag config` (alias `setup`, `doctor`) relance ces vérifications à tout moment et affiche le bilan complet. La configuration est enregistrée dans `~/.config/agora-cli/config.json` (macOS / Linux) ou `%APPDATA%\agora-cli\config.json` (Windows).

> **Pourquoi gh demande sa propre connexion ?** Git sait parler à GitHub (push, pull), mais pas ouvrir une PR ni rendre une review : c'est l'API GitHub, à laquelle seule `gh` accède. `ag` ne va volontairement pas lire tes identifiants Git pour les donner à `gh` : la connexion par le navigateur est plus sûre, et ne se fait qu'une fois.

**Windows / PowerShell** : si tu vois *« l'exécution de scripts est désactivée »*, lance une fois
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (ou utilise `ag.cmd`).

**macOS** : si tu as déjà *The Silver Searcher* (`ag`), la commande installée en dernier gagne.

Pour désinstaller : `npm unlink -g agora-cli`.

## Utilisation

Tape simplement `ag` pour ouvrir le menu. Il s'affiche comme une page qui se met à jour sur place, et en quittant tu retrouves ton terminal intact. Il s'adapte à la taille du terminal, même petit ou redimensionné en cours de route : en-tête sur une ligne, listes qui défilent, textes coupés plutôt que repliés, aide sur deux lignes par commande. Tu peux aussi lancer une action directement :

| Catégorie     | Commande            | Raccourcis         | Ce que ça fait                                                                                          |
| ------------- | ------------------- | ------------------ | ------------------------------------------------------------------------------------------------------- |
| Branches      | `ag new [type/nom]` | `n`, `b`           | Crée une branche depuis la **dernière version** de `develop` (ou de `main` pour un `hotfix`) et la publie |
|               | `ag switch [nom]`   | `sw`, `go`         | Change de branche. `ag sw forum` trouve la branche qui contient « forum »                                |
|               | `ag clean`          | `cl`               | Supprime les branches locales dont la PR a été mergée                                                    |
| Mon travail   | `ag save`           | `s`, `commit`      | Choix des fichiers, commit guidé `type(scope): description`, push                                        |
|               | `ag sync`           | `sy`, `pull`       | Pull des commits des collègues + merge des nouveautés de `develop`, puis push                           |
| Pull Requests | `ag pr`             | `p`                | Ouvre ta PR vers la bonne branche, titre et liste des commits préremplis                                |
|               | `ag review [n°]`    | `r`, `rv`          | Review des PR de l'équipe : diff, test en local, approuver / demander des changements / commenter, merger |
| Autres        | `ag config`         | `setup`, `doctor`  | Vérifie et répare la configuration (dossier, identité, connexion, gh). Pas dans le menu                |
|               | `ag help`           | `-h`, `--help`     | Toutes les commandes, leurs raccourcis et options (aussi dans le menu : « 📖 Toutes les commandes ») |

Dans le menu, « 📖 Toutes les commandes » ouvre la même aide que `ag help`, en plein écran (`Échap` pour revenir). `Ctrl+C` annule à tout moment. Dans la review, `Échap` remonte d'un niveau (fichiers → fiche → liste → menu).

### Review d'une PR (`ag review`)

- **Liste** : les PR où ta review est demandée d'abord, puis les autres, puis les tiennes, avec les approbations (`1/2 ✔`), la CI et l'auteur.
- **Fiche** : branches, contenu, qui a approuvé, état de la CI, et ce qui bloque encore le merge. Le nombre d'approbations requis est lu dans `.github/rulesets/`.
- **Diff** : choisis un fichier, il s'ouvre en plein écran. `↑↓` défiler, `Espace` page suivante, `←→` fichier précédent/suivant, `Échap` retour.
- **Tester en local** : `ag` met tes modifications de côté et bascule sur la branche de la PR. *Finir le test* te ramène sur ta branche et remet tes modifications, même si tu as quitté `ag` entre-temps.
- **Donner son avis** : approuver, demander des changements ou commenter, avec un message global. Pour commenter une ligne précise, *Ouvrir sur GitHub*.
- **Merger** : proposé seulement quand tout est vert (approbations, CI, pas de changements demandés). Squash merge, puis suppression de la branche.

## Les filets de sécurité

- **Modifications non commitées** : avant de changer de branche ou de synchroniser, `ag` demande s'il faut les emporter, les committer ou les mettre de côté (stash). Il ne les écrase jamais.
- **Branches protégées** : un `ag save` sur `develop`, `staging` ou `main` propose de déplacer tes modifications vers une nouvelle branche.
- **Push refusé** parce qu'un·e collègue a poussé avant toi : `ag` récupère ses commits et renvoie.
- **Conflits** : `ag sync` liste les fichiers concernés et explique comment les résoudre. Une fois résolus, relance `ag sync` : il finalise le merge, pousse, et te rend ce qu'il avait mis de côté.
- **Noms de branche** : `Page Profil !` devient `page-profil`, et les noms refusés par la CI sont signalés avant d'ouvrir la PR.
- **Hors ligne** : `ag new` propose de partir de la dernière version connue de `develop` (avec son âge) et de publier plus tard. Les autres commandes expliquent clairement le problème, et rendent ce qu'elles avaient mis de côté.
- **Erreurs Git / GitHub traduites** : pas de connexion, accès refusé (clé SSH, jeton expiré), dépôt introuvable, délai dépassé… chacune avec la marche à suivre. Le message brut de Git reste affiché en dessous.
- **Opération Git en cours** (rebase, cherry-pick… lancés à la main) : `ag` refuse de toucher au dépôt et donne la commande pour la terminer ou l'annuler.
- **Environnement** : Node trop ancien, Git absent ou trop vieux, lancement hors d'un terminal interactif : message clair au lieu d'un plantage.
- **Nettoyage** : comme les PR sont mergées en *squash*, `ag clean` se base sur « branche supprimée sur GitHub ». Seules ces branches sont cochées par défaut.

## Organisation du code

```
cli/
├── bin/ag.js                 point d'entrée : `ag` → menu, `ag <commande>` → action directe
└── src/
    ├── app/                  l'application
    │   ├── main.js           démarrage : vérifications, premier lancement, routage
    │   ├── setup.js          assistant de configuration (ag config)
    │   ├── commands.js       commandes rangées par catégorie (menu, aide, routage)
    │   ├── menu.js           menu « page » qui se redessine
    │   ├── help.js           ag help, et l'onglet « Toutes les commandes »
    │   └── run.js            exécution d'une commande et gestion des erreurs
    ├── commands/             une action par fichier : new, switch, clean, save, sync, pr, review
    ├── steps/                étapes interactives partagées par les commandes
    │   ├── dirty-tree.js     modifications non commitées : emporter, committer, mettre de côté
    │   ├── github.js         installation et connexion de gh
    │   ├── merge.js          merge, et aide à la résolution des conflits
    │   └── push.js           push, et récupération si un collègue a poussé avant
    ├── core/                 logique sans affichage
    │   ├── exec.js           lancement de git / gh sans shell, avec délais max (portable macOS / Windows)
    │   ├── diagnose.js       traduit les erreurs de git / gh en explications
    │   ├── config.js         fichier de configuration de ag
    │   ├── repo.js           trouver et valider le dossier Agora
    │   ├── system.js         versions, identité, connexion GitHub, état de gh
    │   ├── git.js            petites fonctions Git
    │   ├── gh.js             petites fonctions GitHub CLI
    │   ├── review.js         état d'une PR (approbations, CI, blocages), diff, session de test
    │   ├── flow.js           règles du flux de branches (aligné avec .github/workflows/branch-flow.yml)
    │   └── state.js          état du dépôt lu en une fois (en-tête et indications du menu)
    └── ui/                   affichage
        ├── prompts.js        questions (clack traduit en français), spinner
        ├── grouped-select.js menu à catégories
        ├── nothing.js        l'état « rien à faire », identique pour toutes les commandes
        ├── pager.js          liseuse plein écran au clavier (aide, diff)
        ├── diff-viewer.js    diff d'une PR, coloré, dans la liseuse
        ├── format.js         couleurs, pluriels, dates relatives, fichiers
        ├── screen.js         en-tête, écran « page », taille du terminal, passage de main à git / gh
        └── errors.js         AgError, CancelError, StopError, affichage des erreurs
```

Pour ajouter une commande : créer `src/commands/<nom>.js`, puis l'ajouter dans une catégorie de `src/app/commands.js` : le menu et l'aide suivent automatiquement. Une commande se termine toujours de l'une de ces façons, et le menu s'occupe de l'affichage :

| La commande…                                   | Elle fait                                 | Le menu affiche                                        |
| ---------------------------------------------- | ----------------------------------------- | ------------------------------------------------------ |
| a réussi                                       | `return 'phrase de résultat'`             | retour au menu, avec la phrase en ✔                    |
| n'avait rien à faire                           | `return nothing('Titre', 'explication')`  | la page reste, avec le bloc ○ « rien à faire »         |
| a été annulée (Échap, « Non », rien de coché)  | `throw new CancelError()`                 | retour au menu, avec « annulé »                        |
| a rencontré un problème                        | `throw new AgError('…', 'conseil')`       | la page reste, avec l'erreur expliquée                 |

Si la commande affiche un avertissement (`p.log.warn`) en chemin, la page reste aussi : il n'est jamais effacé avant d'avoir été lu.

Stack : [`@clack/prompts`](https://github.com/bombshell-dev/clack) pour les prompts et [`picocolors`](https://github.com/alexeyraspopov/picocolors) pour les couleurs. `AG_DEBUG=1 ag …` affiche la stack trace complète des erreurs inattendues. `AG_CONFIG_DIR=… ag` utilise un autre dossier de configuration (pratique pour tester le premier lancement).
