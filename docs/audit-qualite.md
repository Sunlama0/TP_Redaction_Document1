# Audit qualite DCT - SupEvents

_Derniere mise a jour : 2026-05-12_

**Audite par** : Equipe projet SupEvents  
**Date** : 2026-05-12  
**Version DCT** : version locale initiale

## Categorie 1 - Structure

| N° | Critere | Score | Commentaire | Action recommandee |
|---|---|---:|---|---|
| S1 | Toutes les sections du squelette de reference sont presentes. | 2 | Les sections 1 a 12 sont creees avec fichiers dedies. | Maintenir le sommaire lors des ajouts. |
| S2 | Page de garde complete. | 2 | Titre, version, date, statut, auteurs et destinataires sont renseignes. | Completer les noms exacts des membres du groupe. |
| S3 | Sommaire present et navigable. | 2 | Le README liste les sections avec liens relatifs. | Verifier les liens en CI. |
| S4 | Historique des revisions present et a jour. | 2 | Le fichier §2 trace les etapes principales. | Ajouter une ligne a chaque evolution. |
| S5 | Glossaire present avec au moins 10 termes. | 2 | Le glossaire contient plus de 15 termes contextualises. | Ajouter les termes apparus en implementation. |
| S6 | Numerotation coherente. | 2 | La numerotation suit le squelette DCT. | Garder les prefixes de fichiers stables. |

Total Structure : 12 / 12

## Categorie 2 - Completude

| N° | Critere | Score | Commentaire | Action recommandee |
|---|---|---:|---|---|
| C1 | Modules ou composants documentes. | 1 | Trois modules sont detailles ; AuthModule, EventModule et UserModule sont catalogues mais pas encore en fiches completes. | Ajouter des fiches completes si la soutenance exige tous les modules. |
| C2 | Flux critiques avec diagrammes de sequence. | 2 | Inscription, echec paiement, SSO et webhook Stripe sont couverts. | Ajouter un flux annulation evenement si besoin. |
| C3 | Modele de donnees complet. | 2 | ER et dictionnaire couvrent les entites principales et contraintes. | Ajuster si le schema implemente diverge. |
| C4 | Contrats API documentes. | 2 | Endpoints, auth, codes retour et dependances sont renseignes. | Ajouter exemples request/response en phase implementation. |
| C5 | Exigences transverses traitees. | 2 | Securite, performance, RGPD, accessibilite, i18n et observabilite sont couverts. | Relier aux tests reels une fois disponibles. |
| C6 | Matrice de tracabilite presente. | 2 | Les 21 exigences CDC sont tracees. | Maintenir apres chaque changement d'architecture. |
| C7 | Au moins 3 ADR significatifs. | 2 | Trois ADR structurants sont fournis. | Ajouter ADR si nouveau choix contestable. |

Total Completude : 13 / 14

## Categorie 3 - Coherence

| N° | Critere | Score | Commentaire | Action recommandee |
|---|---|---:|---|---|
| CO1 | Terminologie identique entre sections. | 2 | Les termes Ticket, Payment, Event, User sont coherents. | Surveiller les synonymes Reservation ou Booking. |
| CO2 | Entites coherentes avec API. | 2 | Les endpoints manipulent les entites du dictionnaire. | Valider avec OpenAPI en iteration suivante. |
| CO3 | Composants des diagrammes correspondent aux modules. | 2 | Les modules cites existent dans §6.1 et §7. | Completer les fiches non detaillees si necessaire. |
| CO4 | Choix technologiques coherents avec ADR. | 2 | RabbitMQ, verrous PostgreSQL et idempotence sont relies aux ADR. | Ajouter ADR pour choix QR code si le sujet devient central. |
| CO5 | Absence de contradiction detectee. | 2 | Les contraintes Stripe, HMAC et RGPD sont coherentes. | Refaire l'audit apres toute modification majeure. |
| CO6 | Versions de diagrammes coherentes. | 1 | Les diagrammes n'ont pas encore de numero de version individuel. | Ajouter une legende versionnee si le support de cours l'exige. |

Total Coherence : 11 / 12

## Categorie 4 - Lisibilite

| N° | Critere | Score | Commentaire | Action recommandee |
|---|---|---:|---|---|
| L1 | Diagrammes lisibles a 100 %. | 2 | Les diagrammes sont separes et les 13 blocs Mermaid ont ete rendus avec Mermaid CLI localement. | Refaire le rendu apres toute modification de diagramme. |
| L2 | Texte en voix active et phrases courtes. | 2 | Les sections sont redigees en paragraphes courts. | Raccourcir les phrases ajoutees ulterieurement. |
| L3 | Tableaux correctement formates. | 2 | Les tables ont en-tetes et colonnes coherentes. | Verifier le rendu GitHub apres push. |
| L4 | Mermaid se rend sans erreur. | 2 | Les 13 blocs Mermaid sont extraits et rendus sans erreur par Mermaid CLI. | Garder la verification CI active. |
| L5 | Pas de redondance texte/diagramme. | 2 | Les paragraphes de lecture expliquent les choix visibles. | Eviter les descriptions verbatim. |
| L6 | Pyramide inversee respectee. | 2 | Les sections commencent par l'information principale. | Maintenir ce style lors des ajouts. |

Total Lisibilite : 12 / 12

## Categorie 5 - Maintenabilite

| N° | Critere | Score | Commentaire | Action recommandee |
|---|---|---:|---|---|
| M1 | CODEOWNERS present et assigne les fichiers. | 1 | CODEOWNERS existe mais utilise un owner local a adapter au depot distant. | Remplacer par les handles GitHub reels du groupe. |
| M2 | Convention de nommage respectee. | 2 | Les fichiers sont en kebab-case et numerotes. | Conserver la convention. |
| M3 | Liens internes fonctionnels. | 2 | Les liens relatifs internes ont ete verifies localement. | Laisser la CI refaire ce controle en pull request. |
| M4 | Date de derniere mise a jour visible. | 2 | Chaque fichier Markdown de documentation contient une date. | Mettre a jour lors des modifications. |
| M5 | Aucun code source applicatif colle. | 2 | Les snippets sont pseudo-code, JSON schema ou workflow CI. | Eviter les extraits applicatifs reels. |

Total Maintenabilite : 9 / 10

## Synthese

**Total general** : 57 / 60 (95 %)

### Top 5 des defauts les plus impactants

1. C1 - Tous les modules ne disposent pas encore d'une fiche complete en six rubriques.
2. M1 - Les owners doivent etre remplaces par les handles reels du groupe.
3. CO6 - Les diagrammes n'ont pas encore de version individuelle.
4. C1 - Les modules non detailles pourraient recevoir une fiche complete.
5. CO6 - Les diagrammes n'ont pas encore de version individuelle.

### Plan de correction

| Priorite | Defaut | Impact | Cout | Action |
|---|---|---|---|---|
| P1 | Owners generiques | Moyen | Faible | Remplacer `@LucasAveline` par les handles reels. |
| P1 | Validation CI distante | Moyen | Faible | Ouvrir une PR GitHub pour confirmer CODEOWNERS et workflow. |
| P2 | Fiches modules restantes | Moyen | Moyen | Ajouter AuthModule, EventModule et UserModule si l'evaluation l'exige. |
| P2 | Liens internes | Moyen | Faible | Laisser markdown-link-check valider tous les fichiers. |
| P3 | Version diagrammes | Faible | Faible | Ajouter une mention de version si la DCT evolue souvent. |
