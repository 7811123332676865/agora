# Cas d'utilisation

Diagramme de cas d'utilisation de la V1 d'Agora (forum de discussion et débat collaboratif).

## Diagramme

```mermaid
flowchart LR
    %% ============================================================
    %% Diagramme de cas d'utilisation — Forum & débat collaboratif (V1)
    %% Conventions :
    %%   ───        association acteur / cas d'utilisation
    %%   ══▶        généralisation (l'enfant hérite du parent)
    %%   -.-▶       «include» (base → inclus) / «extend» (extension → base)
    %% Hors périmètre V1 (cf. cahier des charges) : débat compétitif,
    %% défis réguliers, classement, traduction automatique.
    %% ============================================================

    %% ===== Acteurs principaux =====
    U["👤 Utilisateur<br/><i>(acteur abstrait)</i>"]
    NA["👤 Utilisateur anonyme<br/><i>(compte temporaire)</i>"]
    UA["👤 Utilisateur authentifié"]
    MOD["👤 Modérateur"]
    ADM["👤 Administrateur"]

    %% ===== Acteur secondaire =====
    IA["🤖 IA<br/><i>(système externe)</i>"]

    subgraph SYS["Forum de discussion & débat collaboratif — V1"]
        direction TB

        subgraph P_DEBAT["Participation au débat"]
            direction TB
            UC_CONSULT([Consulter les fils et<br/>l'arbre d'arguments])
            UC_COMMENT([Commenter un fil<br/>ou un argument])
            UC_DEV([Développer un argument])
            UC_REPONDRE([Répondre par un<br/>argument enfant])
            UC_VOTER([Voter la pertinence<br/>d'un argument])
            UC_SIGNALER([Signaler un comportement<br/>contraire aux règles])
            UC_ERR_IA([Signaler une erreur de l'IA])
        end

        subgraph P_COMPTE["Compte utilisateur"]
            direction TB
            UC_INSCRIRE([S'inscrire])
            UC_RGPD([Accepter la politique<br/>de confidentialité RGPD])
            UC_CONNEXION([Se connecter])
            UC_FIL([Gérer ses fils de discussion<br/>créer / modifier / supprimer])
            UC_HISTO([Consulter l'historique de<br/>ses fils et commentaires])
            UC_SUCCES([Obtenir des succès / badges])
            UC_FAVORIS([Gérer ses favoris])
            UC_PREFS([Personnaliser ses préférences<br/>couleurs, signature])
            UC_DONNEES([Gérer ses données<br/>personnelles RGPD])
        end

        subgraph P_MODO["Modération"]
            direction TB
            UC_SIGNAL_TRAIT([Traiter les signalements])
            UC_SANCTION([Sanctionner un utilisateur])
            UC_SUSPENDRE([Bannir temporairement])
            UC_BANNIR([Bannir définitivement])
            UC_BAN_FIL([Bannir un fil de discussion])
            UC_SUPPR_COM([Supprimer un commentaire])
            UC_DESTIT([Lancer un vote de destitution<br/>d'un modérateur])
        end

        subgraph P_ADMIN["Administration"]
            direction TB
            UC_ADMIN([Administrer l'ensemble de l'application<br/>lecture / écriture / modification])
            UC_PUB([Gérer les publications<br/>fils, commentaires, arguments])
        end

        subgraph P_IA["Traitements automatiques"]
            direction TB
            UC_FUSION([Fusionner les arguments similaires])
            UC_TAGS([Ajouter des tags de concepts])
            UC_SYNTH([Synthétiser le débat])
            UC_SOURCES([Proposer des sources<br/>en lien avec le sujet])
        end
    end

    %% ===== Généralisation des acteurs =====
    NA ==>|hérite de| U
    UA ==>|hérite de| U
    MOD ==>|hérite de| UA
    ADM ==>|hérite de| MOD

    %% ===== Utilisateur (droits communs anonyme / authentifié) =====
    U --- UC_CONSULT
    U --- UC_COMMENT
    U --- UC_VOTER
    U --- UC_SIGNALER
    U --- UC_ERR_IA

    %% ===== Utilisateur anonyme =====
    NA --- UC_INSCRIRE

    %% ===== Utilisateur authentifié =====
    UA --- UC_CONNEXION
    UA --- UC_FIL
    UA --- UC_HISTO
    UA --- UC_SUCCES
    UA --- UC_FAVORIS
    UA --- UC_PREFS
    UA --- UC_DONNEES

    %% ===== Modérateur (sur son forum) =====
    MOD --- UC_SIGNAL_TRAIT
    MOD --- UC_SANCTION
    MOD --- UC_BAN_FIL
    MOD --- UC_SUPPR_COM
    MOD --- UC_DESTIT

    %% ===== Administrateur (sur toute l'application) =====
    ADM --- UC_ADMIN
    ADM --- UC_PUB

    %% ===== IA (acteur secondaire) =====
    UC_FUSION --- IA
    UC_TAGS --- IA
    UC_SYNTH --- IA
    UC_SOURCES --- IA

    %% ===== Relations entre cas d'utilisation =====
    UC_INSCRIRE -.->|«include»| UC_RGPD
    UC_DEV -.->|«extend»| UC_COMMENT
    UC_REPONDRE -.->|«extend»| UC_COMMENT
    UC_FUSION -.->|«extend»| UC_COMMENT
    UC_TAGS -.->|«extend»| UC_FUSION
    UC_SANCTION -.->|«extend»| UC_SIGNAL_TRAIT
    UC_SUSPENDRE ==>|est un| UC_SANCTION
    UC_BANNIR ==>|est un| UC_SANCTION

    %% ===== Styles =====
    classDef acteur fill:#ffffff,stroke:#1e1e2e,stroke-width:2px
    classDef abstrait fill:#ffffff,stroke:#1e1e2e,stroke-width:2px,stroke-dasharray:5 3
    classDef systeme fill:#eef6ff,stroke:#2b6cb0,stroke-width:2px
    class NA,UA,MOD,ADM acteur
    class U abstrait
    class IA systeme
```
