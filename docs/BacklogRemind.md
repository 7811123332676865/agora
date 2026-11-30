## Conception et maquettes

**Objectif** : l'équipe dispose d'une conception validée et des maquettes de tous les écrans clés, pour commencer le développement sans ambiguïté.

### US-01 — Parcours utilisateurs et arborescence *(Équipe — 3 pts — M)*
En tant qu'équipe, nous voulons décrire les parcours de chaque acteur et l'arborescence de l'application afin de savoir quels écrans concevoir.
- Un parcours rédigé par acteur : anonyme, authentifié, modérateur, administrateur.
- Arborescence (plan du site) validée par l'équipe et versionnée dans `docs/`.
- Chaque cas d'utilisation du diagramme est rattaché à au moins un écran.

### US-02 — Modèle de données *(Équipe — 5 pts — M)*
En tant qu'équipe, nous voulons un MCD/MLD couvrant utilisateurs, rôles, forums, fils, arguments, votes, signalements et sanctions afin d'éviter les refontes de schéma.
- MCD et MLD validés par l'équipe et versionnés dans `docs/`.
- Dictionnaire de données (type, contrainte, caractère personnel au sens du RGPD).
- La structure en arbre des arguments (parent/enfant) et les développements sont modélisés.

### US-03 — Architecture technique *(Équipe — 3 pts — M)*
En tant qu'équipe, nous voulons une architecture documentée afin de nous répartir le développement.
- Schéma d'architecture Angular / Spring Boot / base SQL.
- Liste des endpoints de l'API REST, regroupés par domaine fonctionnel.
- Stratégie d'authentification et de gestion des rôles décrite.

### US-04 — Charte graphique et design system *(Équipe — 5 pts — M)*
En tant qu'équipe, nous voulons une charte graphique et une bibliothèque de composants afin d'avoir une interface cohérente.
- Palette, typographies, espacements et icônes définis.
- Contrastes conformes au niveau AA (RGAA / WCAG), en thème clair et en thème sombre.
- Composants de base : boutons, champs de formulaire, carte d'argument, badge, message d'erreur.

### US-05 — Wireframes des écrans clés *(Équipe — 5 pts — M)*
En tant qu'équipe, nous voulons des wireframes basse fidélité afin de valider l'organisation des écrans avant le visuel.
- Conception mobile d'abord (360 px), puis déclinaison desktop.
- Couvre tous les écrans de l'arborescence (US-01).

### US-06 — Maquettes : participation au débat *(Équipe — 8 pts — M)*
En tant qu'équipe, nous voulons les maquettes haute fidélité du débat afin de concevoir l'écran le plus différenciant du produit.
- Liste des forums et des fils, page d'un fil avec son arbre d'arguments.
- Actions : commenter, développer, répondre par un argument enfant, voter, signaler.
- Navigation dans un arbre profond sur mobile (repli des branches, navigation par niveau).
- Emplacements prévus pour les productions de l'IA (fusion, tags, synthèse, sources) et le bouton « Signaler une erreur de l'IA ».

### US-07 — Maquettes : compte et espace personnel *(Équipe — 5 pts — M)*
En tant qu'équipe, nous voulons les maquettes du compte utilisateur afin de couvrir l'inscription et l'espace personnel.
- Inscription avec consentement RGPD, connexion, bandeau cookies.
- Profil, historique, favoris, badges, préférences (couleurs, signature), gestion des données personnelles.

### US-08 — Maquettes : modération et administration *(Équipe — 3 pts — S)*
En tant qu'équipe, nous voulons les maquettes des outils de modération afin de concevoir le back-office.
- File des signalements, formulaire de sanction, journal de modération.
- Back-office administrateur : publications, forums, rôles.

### US-09 — Prototype cliquable et test utilisateur *(Équipe — 3 pts — S)*
En tant qu'équipe, nous voulons tester un prototype cliquable afin de corriger les maquettes avant de coder.
- Prototype reliant les écrans du débat et du compte.
- Test avec au moins 3 personnes extérieures à l'équipe ; retours notés et intégrés aux maquettes.

### US-10 — Trancher les points ouverts *(Équipe — 2 pts — M)*
En tant qu'équipe, nous voulons trancher les points ouverts du cahier des charges afin de ne pas bloquer les sprints de développement.
- Chaque décision du tableau « Décisions à prendre » est documentée dans `docs/`, ou reportée avec une date limite.

---

## Sprint 2 — Fondations, comptes et fils de discussion

**Objectif** : un visiteur peut s'inscrire, se connecter, consulter et créer des fils de discussion, sur mobile comme sur desktop.

### US-11 — Socle technique *(tâche technique — 5 pts — M)*
En tant qu'équipe, nous voulons un projet Angular + Spring Boot + base SQL initialisé afin de développer sur une base commune.
- `front/`, `back/`, `database/` créés selon l'arborescence du README.
- Scripts de création de la base issus du MLD (US-02) dans `database/`.
- Lancement local documenté dans le README (« Lancer le projet ») ; le front appelle un endpoint `/health` du back avec succès.

### US-12 — S'inscrire avec consentement RGPD *(Utilisateur anonyme — 5 pts — M)*
En tant qu'utilisateur anonyme, je veux créer un compte afin d'accéder aux fonctionnalités réservées aux inscrits.
- Formulaire : pseudo, e-mail, mot de passe (règles de robustesse affichées).
- La case « J'accepte la politique de confidentialité » est obligatoire et non pré-cochée ; la date et la version de la politique acceptée sont enregistrées.
- Le mot de passe est stocké haché (BCrypt ou Argon2).
- Un e-mail ou un pseudo déjà utilisé affiche une erreur explicite.

### US-13 — Consulter la politique de confidentialité *(Utilisateur — 2 pts — M)*
En tant qu'utilisateur, je veux lire la politique de confidentialité et le bandeau de consentement afin de savoir comment mes données sont utilisées.
- Page accessible depuis le pied de page et depuis l'inscription.
- Bandeau de consentement aux cookies non essentiels au premier accès, avec refus aussi simple que l'acceptation.

### US-14 — Se connecter / se déconnecter *(Utilisateur authentifié — 5 pts — M)*
En tant qu'utilisateur inscrit, je veux me connecter afin de retrouver mon compte.
- Authentification par e-mail + mot de passe, session par JWT (ou cookie de session sécurisé).
- Message d'erreur générique en cas d'échec (pas d'indication sur l'existence du compte).
- Déconnexion disponible depuis toutes les pages.
- Les routes protégées redirigent vers la connexion.

### US-15 — Compte temporaire pour les anonymes *(Utilisateur anonyme — 5 pts — M)*
En tant qu'utilisateur anonyme, je veux recevoir automatiquement un pseudonyme temporaire afin de participer sans m'inscrire.
- Pseudonyme généré par l'application à la première action de participation.
- Le compte temporaire est rattaché au navigateur et expire après la durée décidée au sprint 1.
- Un anonyme ne peut pas créer de fil (droit réservé aux inscrits).

### US-16 — Consulter les forums et les fils *(Utilisateur — 3 pts — M)*
En tant qu'utilisateur, je veux parcourir la liste des forums et de leurs fils afin de trouver un débat qui m'intéresse.
- Liste paginée, triée par date ou par activité.
- Chaque fil affiche titre, auteur, date et nombre d'arguments.

### US-17 — Créer un fil de discussion *(Utilisateur authentifié — 5 pts — M)*
En tant qu'utilisateur authentifié, je veux créer un fil dans un forum afin de lancer un débat.
- Titre et contenu obligatoires ; liens, images, vidéos (par URL) et émojis acceptés.
- Le contenu est assaini côté back (protection XSS).
- Le fil apparaît immédiatement dans la liste du forum.

### US-18 — Modifier / supprimer son fil *(Utilisateur authentifié — 3 pts — M)*
En tant qu'auteur d'un fil, je veux le modifier ou le supprimer afin de corriger ou retirer ma publication.
- Actions visibles et autorisées uniquement pour l'auteur (contrôle back, réponse 403 sinon).
- Suppression avec confirmation ; mention « modifié le … » après modification.

### US-19 — Gabarit responsive et design system *(tâche transverse — 5 pts — M)*
En tant qu'utilisateur mobile, je veux une interface adaptée à mon écran afin d'utiliser l'application sur téléphone.
- Composants de la charte (US-04) intégrés dans Angular et réutilisables.
- Navigation, liste des fils et formulaires utilisables de 360 px à 1440 px.





### Chaque user story contient :
- la formule « En tant que… je veux… afin de… » ;
- des critères d'acceptation ;
- une estimation en points (suite de Fibonacci) ;
- une priorité : M (indispensable), S (souhaitable) ou C (facultatif).

Le fichier contient aussi une « définition de terminé » commune à toutes les stories.

Choix à valider en équipe

- Ordre des sprints : on ne peut modérer qu'une fois qu'il y a du contenu, et l'IA a besoin d'un arbre d'arguments déjà rempli. C'est pour ça qu'elle arrive au sprint 4.
- Test de faisabilité de l'IA au sprint 2 : il compare les options (API externe ou modèle local) et leur impact RGPD. Sans lui, vous découvririez au sprint 4 si l'IA est faisable.
- Points ouverts du cahier des charges : le fichier les rattache à un tableau qui dit avant quel sprint les trancher. Ce sont par exemple les règles du vote de destitution, la fréquence de la synthèse IA, les critères des badges et la durée de vie d'un compte temporaire.
- Abus par les anonymes : comme ils peuvent voter, quelqu'un pourrait créer plusieurs comptes temporaires pour voter plusieurs fois. J'ai prévu une limite du nombre d'actions par compte dans un délai donné.
- Plan de repli : si le sprint 4 déborde, les stories facultatives (sources proposées par l'IA, badges) sont retirées en premier.