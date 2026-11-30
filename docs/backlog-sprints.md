# Backlog V1 — découpage en sprints et user stories

> Sources : cahier des charges `Projet_Forum.docx` et diagramme de cas d'utilisation `Diagramme_Cas_Utilisation_Forum.mmd`.
> Hors périmètre V1 (non découpé ici) : débat compétitif, défis réguliers, classement, traduction automatique.

## Conventions

- **Format** : *En tant que [acteur], je veux [action] afin de [bénéfice].*
- **Points** : estimation relative en suite de Fibonacci (1, 2, 3, 5, 8, 13). Valeurs indicatives, à réestimer en équipe (planning poker).
- **Priorité** : MoSCoW — **M** (Must), **S** (Should), **C** (Could).
- **Définition de terminé (DoD)**, valable pour toutes les US :
  - code relu (revue de PR) et fusionné sur `main` ;
  - tests unitaires sur la logique métier back, tests de composant sur le front ;
  - affichage correct sur mobile (≥ 360 px) et desktop ;
  - contrôle des droits côté back (pas seulement masquage côté front) ;
  - aucune donnée personnelle collectée sans base légale RGPD.

## Vue d'ensemble

| Sprint | Semaines | Objectif | Points |
|---|---|---|---|
| 1 | S1–S2 | Fondations techniques, comptes et fils de discussion | 39 |
| 2 | S3–S4 | Cœur du débat collaboratif : l'arbre d'arguments | 39 |
| 3 | S5–S6 | Modération, administration et espace personnel | 42 |
| 4 | S7–S8 | Traitements IA, gamification, RGPD complet et mise en production | 41 |

Logique de l'ordre : chaque sprint livre un incrément démontrable. On ne peut pas modérer ce qui n'existe pas (sprint 3 après sprint 2), et l'IA a besoin d'un arbre d'arguments alimenté (sprint 4). Pour limiter le risque IA, un **spike** est prévu dès le sprint 2.

---

## Sprint 1 — Fondations, comptes et fils de discussion

**Objectif** : un visiteur peut s'inscrire, se connecter, consulter et créer des fils de discussion, sur mobile comme sur desktop.

### US-01 — Socle technique *(tâche technique — 5 pts — M)*
En tant qu'équipe, nous voulons un projet Angular + Spring Boot + base SQL initialisé afin de développer sur une base commune.
- `front/`, `back/`, `database/` créés selon l'arborescence du README.
- Lancement local documenté dans le README (« Lancer le projet »).
- Le front appelle un endpoint `/health` du back avec succès.

### US-02 — Modèle de données initial *(tâche technique — 3 pts — M)*
En tant qu'équipe, nous voulons un MCD/MLD couvrant utilisateurs, rôles, forums, fils, arguments et votes afin d'éviter les refontes de schéma.
- MCD validé par l'équipe et versionné dans `docs/`.
- Scripts de création dans `database/`.
- La structure en arbre des arguments (parent/enfant) et les développements sont modélisés.

### US-03 — S'inscrire avec consentement RGPD *(Utilisateur anonyme — 5 pts — M)*
En tant qu'utilisateur anonyme, je veux créer un compte afin d'accéder aux fonctionnalités réservées aux inscrits.
- Formulaire : pseudo, e-mail, mot de passe (règles de robustesse affichées).
- La case « J'accepte la politique de confidentialité » est obligatoire et non pré-cochée ; la date et la version de la politique acceptée sont enregistrées.
- Le mot de passe est stocké haché (BCrypt ou Argon2).
- Un e-mail ou un pseudo déjà utilisé affiche une erreur explicite.

### US-04 — Consulter la politique de confidentialité *(Utilisateur — 2 pts — M)*
En tant qu'utilisateur, je veux lire la politique de confidentialité et le bandeau de consentement afin de savoir comment mes données sont utilisées.
- Page accessible depuis le pied de page et depuis l'inscription.
- Bandeau de consentement aux cookies non essentiels au premier accès, avec refus aussi simple que l'acceptation.

### US-05 — Se connecter / se déconnecter *(Utilisateur authentifié — 5 pts — M)*
En tant qu'utilisateur inscrit, je veux me connecter afin de retrouver mon compte.
- Authentification par e-mail + mot de passe, session par JWT (ou cookie de session sécurisé).
- Message d'erreur générique en cas d'échec (pas d'indication sur l'existence du compte).
- Déconnexion disponible depuis toutes les pages.
- Les routes protégées redirigent vers la connexion.

### US-06 — Compte temporaire pour les anonymes *(Utilisateur anonyme — 5 pts — M)*
En tant qu'utilisateur anonyme, je veux recevoir automatiquement un pseudonyme temporaire afin de participer sans m'inscrire.
- Pseudonyme généré par l'application à la première action de participation.
- Le compte temporaire est rattaché au navigateur et expire après une durée définie (à fixer, par exemple 30 jours).
- Un anonyme ne peut pas créer de fil (droit réservé aux inscrits).

### US-07 — Consulter les forums et les fils *(Utilisateur — 3 pts — M)*
En tant qu'utilisateur, je veux parcourir la liste des forums et de leurs fils afin de trouver un débat qui m'intéresse.
- Liste paginée, triée par date ou par activité.
- Chaque fil affiche titre, auteur, date et nombre d'arguments.

### US-08 — Créer un fil de discussion *(Utilisateur authentifié — 5 pts — M)*
En tant qu'utilisateur authentifié, je veux créer un fil dans un forum afin de lancer un débat.
- Titre et contenu obligatoires ; liens, images, vidéos (par URL) et émojis acceptés.
- Le contenu est assaini côté back (protection XSS).
- Le fil apparaît immédiatement dans la liste du forum.

### US-09 — Modifier / supprimer son fil *(Utilisateur authentifié — 3 pts — M)*
En tant qu'auteur d'un fil, je veux le modifier ou le supprimer afin de corriger ou retirer ma publication.
- Actions visibles et autorisées uniquement pour l'auteur (contrôle back, réponse 403 sinon).
- Suppression avec confirmation ; mention « modifié le … » après modification.

### US-10 — Gabarit responsive *(tâche transverse — 3 pts — M)*
En tant qu'utilisateur mobile, je veux une interface adaptée à mon écran afin d'utiliser l'application sur téléphone.
- Navigation, liste des fils et formulaires utilisables de 360 px à 1440 px.

---

## Sprint 2 — Le débat collaboratif

**Objectif** : un débat se construit sous forme d'arbre d'arguments que l'on peut développer, contredire et voter.

### US-11 — Afficher l'arbre d'arguments *(Utilisateur — 8 pts — M)*
En tant qu'utilisateur, je veux visualiser le débat sous forme d'arbre afin de comprendre la structure des arguments.
- Chaque nœud affiche le cœur de l'argument, son score de pertinence et le nombre de développements.
- Les branches se replient et se déplient ; affichage lisible sur mobile (indentation limitée, navigation par niveau).
- Chargement progressif des branches profondes.

### US-12 — Commenter un fil ou un argument *(Utilisateur — 5 pts — M)*
En tant qu'utilisateur, je veux publier un argument à la racine d'un fil afin de prendre part au débat.
- Le cœur de l'argument est limité en longueur (valeur à fixer) pour rester synthétique.
- Accessible aux anonymes (compte temporaire) et aux inscrits.

### US-13 — Développer un argument *(Utilisateur — 5 pts — M)*
En tant qu'utilisateur, je veux ajouter un développement à un argument existant afin de l'étayer (justification, données, source).
- Un argument peut recevoir des développements de plusieurs auteurs.
- Chaque développement affiche son auteur et sa date.

### US-14 — Répondre par un argument enfant *(Utilisateur — 5 pts — M)*
En tant qu'utilisateur, je veux répondre à un argument par un argument enfant afin de le soutenir ou de le contredire.
- L'argument enfant a la même structure (cœur + développements).
- Une position est indiquée : « pour » ou « contre » le parent.

### US-15 — Voter la pertinence d'un argument *(Utilisateur — 5 pts — M)*
En tant qu'utilisateur, je veux voter sur la pertinence d'un argument afin de faire ressortir les meilleurs.
- Un seul vote par compte (temporaire ou inscrit) et par argument ; le vote est modifiable.
- On ne peut pas voter pour son propre argument.
- Les arguments frères peuvent être triés par pertinence.

### US-16 — Gérer ses favoris *(Utilisateur authentifié — 3 pts — S)*
En tant qu'utilisateur authentifié, je veux ajouter un fil en favori afin de le retrouver facilement.
- Ajout et retrait depuis le fil ; page « Mes favoris ».

### US-17 — Consulter son historique *(Utilisateur authentifié — 5 pts — S)*
En tant qu'utilisateur authentifié, je veux voir la liste de mes fils et de mes contributions afin de suivre mon activité.
- Deux onglets : fils créés, arguments et développements publiés.
- Lien direct vers la contribution dans l'arbre.

### US-18 — Spike IA *(tâche technique — 3 pts — M)*
En tant qu'équipe, nous voulons évaluer les options d'IA (API externe ou modèle local, coût, latence, hébergement des données) afin de sécuriser le sprint 4.
- Prototype qui compare deux arguments et retourne un score de similarité.
- Décision d'architecture documentée dans `docs/` (y compris l'impact RGPD : quelles données partent vers un tiers).

---

## Sprint 3 — Modération, administration et espace personnel

**Objectif** : la plateforme est sûre et administrable ; l'utilisateur personnalise son expérience.

### US-19 — Signaler un comportement *(Utilisateur — 3 pts — M)*
En tant qu'utilisateur, je veux signaler un contenu contraire aux règles afin d'alerter la modération.
- Motif obligatoire choisi dans une liste, commentaire optionnel.
- Un même compte ne peut signaler qu'une fois un même contenu.

### US-20 — Traiter les signalements *(Modérateur — 5 pts — M)*
En tant que modérateur, je veux une file des signalements de mon forum afin de les examiner.
- Liste filtrée sur les forums dont il est modérateur.
- Actions : classer sans suite ou appliquer une mesure ; le statut est historisé.

### US-21 — Supprimer un commentaire *(Modérateur — 3 pts — M)*
En tant que modérateur, je veux supprimer un argument ou un commentaire de mon forum afin de retirer un contenu illicite.
- Suppression logique (le contenu est remplacé par « Supprimé par la modération »), ce qui préserve la structure de l'arbre.
- Motif enregistré dans un journal de modération.

### US-22 — Bannir un fil de discussion *(Modérateur — 3 pts — M)*
En tant que modérateur, je veux bannir un fil de mon forum afin de stopper un débat contraire aux règles.
- Le fil n'est plus visible publiquement ; l'auteur en est informé.

### US-23 — Sanctionner un utilisateur : bannissement temporaire *(Modérateur — 5 pts — M)*
En tant que modérateur, je veux bannir temporairement un utilisateur de mon forum afin de sanctionner une infraction.
- Durée et motif obligatoires ; levée automatique à l'échéance.
- L'utilisateur banni ne peut plus publier ni voter sur ce forum et voit la date de fin.

### US-24 — Sanctionner un utilisateur : bannissement définitif *(Administrateur — 3 pts — M)*
En tant qu'administrateur, je veux bannir définitivement un utilisateur afin d'exclure un comportement grave.
- Bannissement sur toute l'application, avec confirmation et motif.

### US-25 — Gérer les publications *(Administrateur — 5 pts — M)*
En tant qu'administrateur, je veux consulter, modifier, masquer ou supprimer n'importe quelle publication afin de garder la maîtrise du contenu.
- Back-office avec recherche par auteur, forum et date.
- Toute action est tracée dans le journal de modération.

### US-26 — Administrer l'application *(Administrateur — 5 pts — S)*
En tant qu'administrateur, je veux gérer les forums, les rôles et les utilisateurs afin d'administrer la plateforme.
- Créer et modifier un forum ; nommer ou retirer un modérateur.

### US-27 — Vote de destitution d'un modérateur *(Modérateur — 5 pts — C)*
En tant que modérateur, je veux lancer un vote de destitution contre un autre modérateur afin de corriger un abus de pouvoir.
- **Prérequis : modalités à définir** (qui vote, quorum, durée du vote).
- Vote limité dans le temps ; résultat appliqué automatiquement.

### US-28 — Personnaliser ses préférences *(Utilisateur authentifié — 5 pts — S)*
En tant qu'utilisateur authentifié, je veux choisir un thème de couleurs et une signature afin de personnaliser mon expérience.
- Thème appliqué immédiatement et conservé entre les sessions, avec un contraste suffisant (accessibilité).
- La signature est ajoutée automatiquement en fin de mes développements.

---

## Sprint 4 — IA, gamification, RGPD et mise en production

**Objectif** : l'IA enrichit le débat, les droits RGPD sont complets et l'application est déployée.

### US-29 — Fusionner les arguments similaires *(IA — 8 pts — M)*
En tant qu'utilisateur, je veux que les arguments similaires soient fusionnés automatiquement afin de lire un débat sans doublons.
- Traitement asynchrone (tâche de fond) déclenché à la publication.
- Les différences sont ajoutées comme développements de l'argument principal ; les votes sont conservés.
- La fusion est réversible par un modérateur, et l'auteur d'origine reste crédité.

### US-30 — Ajouter des tags de concepts *(IA — 3 pts — S)*
En tant qu'utilisateur, je veux voir les concepts soulevés par un argument sous forme de tags afin de naviguer par thème.
- Tags générés lors de la fusion ; clic sur un tag = liste des arguments associés.

### US-31 — Synthétiser le débat *(IA — 5 pts — M)*
En tant qu'utilisateur, je veux lire une synthèse du débat afin d'en saisir les positions principales sans tout parcourir.
- **Prérequis : fréquence à définir** (à la clôture, régulièrement ou selon la fréquentation).
- La synthèse est clairement identifiée comme générée par une IA, avec sa date de génération.

### US-32 — Proposer des sources *(IA — 5 pts — C)*
En tant qu'utilisateur, je veux des sources liées au sujet afin de vérifier et d'approfondir les arguments.
- Liste de liens affichée sur le fil, marquée « suggestion IA ».

### US-33 — Signaler une erreur de l'IA *(Utilisateur — 2 pts — M)*
En tant qu'utilisateur, je veux signaler une fusion, un tag ou une synthèse erronés afin que l'erreur soit corrigée.
- Bouton présent sur chaque production de l'IA ; le signalement arrive dans la file de modération.

### US-34 — Obtenir des succès / badges *(Utilisateur authentifié — 5 pts — C)*
En tant qu'utilisateur authentifié, je veux obtenir des badges selon mon activité afin d'être encouragé à participer.
- **Prérequis : critères à définir** (fidélisation, pertinence des arguments, etc.).
- Badges visibles sur le profil ; notification lors de l'obtention.

### US-35 — Gérer ses données personnelles *(Utilisateur authentifié — 5 pts — M)*
En tant qu'utilisateur authentifié, je veux consulter, exporter, rectifier et supprimer mes données afin d'exercer mes droits RGPD.
- Export des données au format JSON.
- Suppression du compte : données personnelles effacées, contributions anonymisées (pour préserver l'arbre).
- Purge automatique des comptes temporaires expirés.

### US-36 — Recette mobile et accessibilité *(tâche transverse — 3 pts — M)*
En tant qu'utilisateur, je veux une application utilisable sur mobile et accessible afin de pouvoir l'utiliser dans toutes les conditions.
- Parcours principaux testés sur 2 navigateurs mobiles ; pré-audit RGAA des pages clés.

### US-37 — Déploiement *(tâche technique — 5 pts — M)*
En tant qu'équipe, nous voulons une chaîne CI/CD et un environnement de démonstration afin de livrer la V1.
- `docker-compose.yml`, `.env.sample` et pipeline GitHub Actions (build + tests).
- Application accessible en ligne pour la soutenance.

---

## Décisions à prendre avant les sprints concernés

| Point ouvert | US bloquées | À trancher avant |
|---|---|---|
| Durée d'expiration d'un compte temporaire | US-06, US-35 | Sprint 1 |
| Limite de longueur du cœur d'un argument | US-12 | Sprint 2 |
| Choix de l'IA (API externe ou modèle local) et impact RGPD | US-29 à US-32 | Fin du sprint 2 (spike US-18) |
| Modalités du vote de destitution | US-27 | Sprint 3 |
| Fréquence de la synthèse IA | US-31 | Sprint 4 |
| Critères d'attribution des badges | US-34 | Sprint 4 |
| Durée d'ouverture d'un débat (et qui la décide) | US-31 | Sprint 4 |

## Risques identifiés

- **Votes et commentaires anonymes** : risque d'abus (votes multiples par création de comptes temporaires). Prévoir une limitation de débit (*rate limiting*) dès US-06 et US-15.
- **Charge du sprint 4** : l'IA est le différenciateur du produit mais arrive en fin de projet. Si le spike révèle une forte complexité, les US marquées **C** (US-32, US-34) sortent en premier.
- **Affichage de l'arbre sur mobile** : US-11 est la story la plus incertaine côté front ; la maquetter dès le sprint 1.
