# Agora

> Forum de discussion et plateforme de débat collaboratif structuré.

**Équipe auteur : Les Crinières de Feu**

Projet réalisé dans le cadre d'une formation de développeur concepteur d'applications.

---

## Sommaire

1. [Contexte et problématique](#contexte-et-problématique)
2. [Objectifs](#objectifs)
3. [Périmètre de la V1](#périmètre-de-la-v1)
4. [Acteurs et droits](#acteurs-et-droits)
5. [Fonctionnalités](#fonctionnalités)
6. [Le débat collaboratif](#le-débat-collaboratif)
7. [Contraintes](#contraintes)
8. [Hors périmètre / évolutions](#hors-périmètre--évolutions)
9. [Modèle économique envisagé](#modèle-économique-envisagé)
10. [Critères de succès](#critères-de-succès)
11. [Points ouverts](#points-ouverts)
12. [Stack technique et installation](#stack-technique-et-installation)
13. [Structure du dépôt](#structure-du-dépôt)

---

## Contexte et problématique

Les débats en ligne existent depuis longtemps, mais aucun réseau social ne permet aujourd'hui d'échanger des arguments sans noyer les utilisateurs sous des commentaires trop longs ou sans justification. Cela favorise les confrontations individuelles plutôt que logiques, dégrade la clarté de l'argumentaire et n'empêche pas la propagation d'idées fausses, mal justifiées ou fondées sur des données incomplètes.

Le projet consiste à créer un **forum généraliste** (se démarquant de Reddit par ses **débats textuels**) auquel se greffe une **partie débat collaboratif**, qui présente les échanges de manière synthétique et intuitive, et facilite la vérification et la contradiction sans nuire à la qualité du débat. Une meilleure mixité des idées est également attendue.

## Objectifs

À six mois, à mesure que les utilisateurs apprennent à débattre :

- la qualité des fils de discussion principaux et des arguments augmente ;
- l'engagement de nouveaux utilisateurs est facilité ;
- le travail de synthèse de l'intelligence artificielle est facilité.

## Périmètre de la V1

Contenus postables : messages, images, liens, vidéos (avec émojis ; base wiki envisagée).

Domaines fonctionnels couverts (voir le diagramme de cas d'utilisation) :

| Domaine | Contenu |
| --- | --- |
| Compte utilisateur | Inscription, connexion, gestion des fils, historique, succès/badges, favoris, préférences, données RGPD |
| Participation au débat | Consultation, commentaires, développement d'arguments, réponses, vote, signalements |
| Traitements automatiques (IA) | Fusion d'arguments, tags de concepts, synthèse, sources liées |
| Modération | Sanctions, bannissements, suppression, vote de destitution |
| Administration | Accès complet à l'application |

## Acteurs et droits

Les rôles fonctionnent par héritage : **Utilisateur (abstrait)** → Utilisateur anonyme / Utilisateur authentifié → Modérateur → Administrateur. L'**IA** est un système externe qui intervient dans les traitements automatiques.

| Rôle | Droits |
| --- | --- |
| **Utilisateur anonyme** (compte temporaire) | Commenter un fil principal et ses commentaires, voter sur la pertinence d'un argument, signaler un comportement contraire aux règles, signaler une erreur de l'IA, s'inscrire |
| **Utilisateur authentifié** | Droits de l'anonyme (hors inscription) + créer / modifier / supprimer ses fils, consulter l'historique de ses commentaires et fils, recevoir des succès, gérer ses favoris, personnaliser ses préférences (couleurs, signature automatique), gérer ses données personnelles |
| **Modérateur** | Droits de l'utilisateur authentifié + sanctionner un utilisateur (bannissement temporaire ou définitif), bannir un fil, supprimer des commentaires, traiter les signalements, lancer un vote de destitution d'un autre modérateur |
| **Administrateur** | Droits du modérateur sur toute l'application, y compris le bannissement définitif, avec accès en lecture / écriture / modification sur l'ensemble de l'application |

## Fonctionnalités

### Compte utilisateur

- S'inscrire (acceptation obligatoire de la politique de confidentialité RGPD) et se connecter
- Gérer ses fils de discussion (créer, modifier, supprimer)
- Consulter l'historique de ses fils et commentaires
- Obtenir des succès / badges selon son activité (fidélisation, conseil, autres critères à définir)
- Gérer ses favoris
- Personnaliser ses préférences (couleurs, signature ajoutée automatiquement en fin de message)
- Gérer ses données personnelles (RGPD)

### Participation au débat

- Consulter les fils et l'arbre d'arguments
- Voter la pertinence d'un argument
- Commenter un fil ou un argument, développer un argument, répondre par un argument enfant
- Signaler un comportement contraire aux règles
- Signaler une erreur de l'IA

### Traitements automatiques (IA)

- Fusionner les arguments similaires
- Ajouter des tags de concepts lors des fusions
- Synthétiser le débat
- Proposer des sources et ressources en lien avec le sujet

### Modération

- Traiter les signalements
- Sanctionner un utilisateur (bannissement temporaire ou définitif)
- Bannir un fil de discussion
- Supprimer un commentaire
- Lancer un vote de destitution d'un modérateur

### Administration

- Administrer l'ensemble de l'application
- Gérer les publications (fils, commentaires, arguments)

## Le débat collaboratif

- Les arguments forment une **structure en arbre** : chaque nœud est un argument.
- Un argument est composé d'un **cœur** et de l'ensemble des **développements** apportés, chacun pouvant être rédigé par un interlocuteur différent.
- Les utilisateurs **votent la pertinence** de chaque argument.
- Une **IA fonctionne en tâche de fond** pour fusionner les arguments similaires et ajouter leurs différences dans le développement de l'argument principal.
- Chaque argument peut avoir des **arguments enfants** qui répondent à leur parent et sont structurés de la même manière.

## Contraintes

- Conformité au **RGPD** (affichage du message de consentement, pouvoir ensuite informer sur le RGPD).
- Application **utilisable sur support mobile** (couche de déploiement mobile envisagée).

## Hors périmètre / évolutions

Reportés à une version ultérieure :

- **Défis réguliers** sur des sujets variés, du plus trivial (« L'œuf ou la poule ? ») au plus sérieux (« Sommes-nous encore en démocratie ? ») ; fréquence et règles à déterminer. À leur clôture, un défi pourrait devenir un fil de discussion principal.
- **Débat compétitif** : échanges en 5-6 étapes avec des textes de 15-20 lignes, classement et récompenses, détection de textes générés par IA.
- Défi public lancé à un utilisateur sur un sujet précis.
- Classement compétitif et système de récompense (gamification) selon la pertinence et le développement des arguments.

Autres pistes du backlog (non priorisées) :

- Traduction automatique
- Mise en avant des débats les plus votés / controversés
- Suggestions de sujets ou de publications ; idées de débats proposées par les utilisateurs
- Affichage de publicités
- Gestion des utilisateurs non inscrits (compte temporaire, pseudonyme attribué par l'application)
- Nouvelles fonctionnalités réservées aux inscrits

## Modèle économique envisagé

Revenus issus de la **publicité** ou d'**inscriptions payantes / abonnements**. Il n'y a pas de client au sens strict : le public visé est constitué d'utilisateurs en quête d'échange.

## Critères de succès

L'application dispose de suffisamment de contenu pour **s'auto-entretenir** et d'une **communauté active**.

## Points ouverts

- Durée d'ouverture d'un débat : qui la décide ?
- Fréquence de la synthèse IA : à la clôture, régulièrement, ou selon la fréquentation ?
- Modalités de succès du vote de destitution des modérateurs
- Critères d'attribution des succès / badges
- Fréquence et règles des défis (journaliers, hebdomadaires, mensuels)
- Orientation produit : forum généraliste avec débats, plutôt que forum dédié au développement de débats

## Stack technique et installation

*À compléter.*

---

## Structure du dépôt

```text
Agora/
├── front/               # Application cliente Angular
├── back/                # API Spring Boot (Maven)
├── database/            # Scripts SQL (schéma, données de test)
├── docs/                # Documents de conception (cas d'utilisation, diagrammes)
├── team/                # Gestion de projet et organisation de l'équipe
├── .github/workflows/   # Pipelines CI/CD (GitHub Actions)
├── .claude/             # Configuration de l'assistant IA
├── CLAUDE.md            # Règles de l'équipe pour l'assistant IA
├── docker-compose.yml   # Orchestration des services
├── .env.sample          # Modèle de variables d'environnement
├── .env                 # Variables d'environnement locales (non versionné)
├── .gitignore
└── README.md
```

| Dossier | Mise en place |
| --- | --- |
| `docs/` | Dès le démarrage (`use-cases.md`) |
| `database/` | Module SQL |
| `front/` | Module Angular (`ng new front` exécuté à la racine) |
| `back/` | Semaine projet Spring Boot (`pom.xml` dans ce dossier) |
| `team/`, `CLAUDE.md`, `.claude/` | Module gestion de projet |
| `.github/workflows/`, `docker-compose.yml`, `.env.sample` | Module CI/CD (`.env` dès Spring Boot) |

---

© Les Crinières de Feu
