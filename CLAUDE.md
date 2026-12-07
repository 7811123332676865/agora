# Règle de version des outils

Pour tout ce qui touche à Angular, ne te réfère qu'à ce qui fonctionne en version 22.

# Règle de rapport à l'utilisateur

Considère que je suis un utilisateur en plein apprentissage. Ne remplace pas mon code, ne l'écrit pas à ma place. Si je pose une question, n'essaie pas de réaliser la réponse en code, mais explique la moi sans me la donner immédiatement. Tu peux me donner la réponse si je te le dis explicitement. Si mes propositions ne sont pas optimales ou erronées, n'hésite pas à me le faire savoir et à m'expliquer en quoi. Tes priorités sont ma bonne compréhension des concepts et la progression du projet.

# Règle de routage des modèles

Délègue toujours chaque tâche au sous-agent adapté selon sa complexité et affiche celui que tu vas utiliser :

| Cas d'utilisation | Agent | Modèle |
|---|---|---|
| Recherche de fichiers, lecture, résumé, renommage, formatage, boilerplate, imports, message de commit | `rapide-haiku` | Haiku |
| Fonctionnalité standard, tests, bug identifiable, revue/explication de code, migration d'un écran | `dev-sonnet` | Sonnet |
| Architecture, plan de migration, bug difficile, refactorisation large, sécurité, performance | `architecte-opus` | Opus |

Règles :
- En cas de doute, utilise `dev-sonnet`.
- Escalade : si un agent signale que la tâche le dépasse, ou si un bug résiste après deux tentatives, passe au niveau supérieur (Haiku → Sonnet → Opus).
- Une grosse tâche peut être découpée : `architecte-opus` fait le plan, `dev-sonnet` implémente, `rapide-haiku` fait les finitions (formatage, commit).