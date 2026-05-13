# Verification de completude des TP

_Derniere mise a jour : 2026-05-13_

Ce controle croise la DCT SupEvents avec les consignes des TP 1.3 a 1.7 et les supports de redaction fournis. Il distingue les livrables documentaires presents dans le depot des actions procedurales qui dependent d'une pull request ou d'une revue croisee externe.

## Synthese

| TP | Attendu principal | Statut local | Preuves dans le depot |
|---|---|---|---|
| TP 1.3 | Vues C4, composants backend et sequences d'inscription/echec paiement. | Complet | `docs/06-architecture-generale/06.1-vue-logique.md`, `docs/06-architecture-generale/06.2-vue-processus.md` |
| TP 1.4 | Modele de donnees, dictionnaire, stockage, contrats REST et evenements async. | Complet | `docs/06-architecture-generale/06.4-vue-donnees.md`, `docs/08-interfaces-api.md` |
| TP 1.5 | Trois fiches modules detaillees et trois ADR au format retenu. | Complet | `docs/07-conception-detaillee/07-modules.md`, `docs/11-decisions-architecture/` |
| TP 1.6 | STRIDE, performance, RGPD et matrice de tracabilite 13 EF + 8 ENF. | Complet | `docs/09-exigences-transverses.md`, `docs/10-matrice-tracabilite.md` |
| TP 1.7 | Audit qualite, corrections, CODEOWNERS, workflow CI et trace de validation. | Complet localement | `docs/audit-qualite.md`, `.github/CODEOWNERS`, `.github/workflows/docs-quality.yml`, `docs/ci-validation.md` |

## Controle detaille

### TP 1.3 - Modelisation de l'architecture

| Critere | Statut | Observation |
|---|---|---|
| C4 Context avec Etudiant, Organisateur, Administrateur, Stripe, SendGrid, SSO et CDN. | OK | Tous les acteurs et systemes tiers sont presents avec labels de protocole. |
| C4 Containers avec technologies, protocoles et ports. | OK | Frontend, gateway, backend, PostgreSQL, Redis, RabbitMQ, worker et S3/MinIO sont presents. |
| Composants Backend API avec les six modules. | OK | AuthModule, UserModule, EventModule, TicketModule, PaymentModule et NotificationModule sont modelises. |
| Sequence inscription complete avec paiement, webhook, QR code et notification. | OK | Le diagramme utilise `alt` pour succes/echec et `opt` pour la liste d'attente. |
| Sequence echec paiement avec refus, timeout, liberation reservation, notification et logging. | OK | Les deux cas Stripe sont distingues et menent a `payment.failed`. |

### TP 1.4 - Modele de donnees et contrats API

| Critere | Statut | Observation |
|---|---|---|
| ER diagram couvrant au minimum User, Event, Ticket, Payment, Notification, Organizer. | OK | Le modele ajoute aussi TicketType, RefreshToken et WaitingListEntry. |
| Dictionnaire de donnees complet par entite. | OK | Chaque attribut du diagramme est decrit avec contraintes et sensibilite RGPD. |
| Justification PostgreSQL, Redis, S3/MinIO et RabbitMQ. | OK | Les usages sont relies aux transactions, TTL, objets volumineux et evenements. |
| Tableau synoptique REST exhaustif. | OK | Les endpoints principaux couvrent auth, events, tickets, paiements, exports et admin. |
| Documentation d'au moins deux evenements asynchrones avec JSON Schema. | OK | Trois evenements sont documentes : `ticket.confirmed`, `payment.failed`, `event.cancelled`. |
| Conventions transverses API. | OK | Problem Details, versioning, rate limiting et quotas sont presents. |

### TP 1.5 - Modules et ADR

| Critere | Statut | Observation |
|---|---|---|
| Trois modules detailles. | OK | TicketModule, PaymentModule et NotificationModule sont detailles. |
| Six rubriques par module. | OK | Responsabilite, contrat, diagramme, algorithme, erreurs, cas limites et decisions sont presents. |
| Contrats alignes avec la section API. | OK | Les endpoints de modules indiquent methode, chemin et codes retour. |
| Appels sortants avec protocole et finalite. | OK | Les dependances PostgreSQL, Redis, RabbitMQ, Stripe et SendGrid sont qualifiees. |
| Minimum quatre erreurs et deux cas limites par module. | OK | Chaque module depasse le minimum attendu. |
| Trois ADR avec alternatives et consequences. | OK | ADR-001 RabbitMQ, ADR-002 verrou pessimiste, ADR-003 idempotence. |
| Index ADR et template. | OK | `README.md` et `template.md` sont presents dans le dossier ADR. |

### TP 1.6 - Exigences transverses et tracabilite

| Critere | Statut | Observation |
|---|---|---|
| Deux analyses STRIDE. | OK | Inscription payante et webhook Stripe sont couverts. |
| Diagrammes de sequence securite. | OK | Les deux flux critiques sont modelises en Mermaid. |
| Trois exigences de performance chiffrees. | OK | Latence catalogue, disponibilite et concurrence d'inscription sont traitees. |
| Budget d'erreur explicite. | OK | Le SLO 99,5 % donne 3 h 36 min par mois. |
| RGPD : registre, protections et droits. | OK | Acces, oubli et rectification sont decrits avec delai et traces. |
| Matrice 13 EF + 8 ENF. | OK | Les 21 exigences sont couvertes et reliees aux sections/ADR. |
| Synthese de couverture. | OK | La section 10 indique 13 / 13 EF, 8 / 8 ENF et aucune exigence orpheline. |

### TP 1.7 - Audit qualite et CI

| Critere | Statut | Observation |
|---|---|---|
| Grille d'audit qualite a 60 points. | OK | `docs/audit-qualite.md` contient les cinq categories et un score global. |
| Plan de correction priorise. | OK | Les defauts sont classes par priorite, impact et cout. |
| CODEOWNERS. | OK | `.github/CODEOWNERS` couvre les zones documentaires. |
| Workflow CI documentaire. | OK | Lint Markdown, liens et Mermaid sont executes sur pull request. |
| Trace de validation locale. | OK | `docs/ci-validation.md` liste les controles executes. |

## Points proceduraux a verifier hors depot local

| Point | Statut | Commentaire |
|---|---|---|
| Pull request ouverte pour revue. | Hors depot local | A confirmer sur GitHub lorsque le depot distant est utilise. |
| Commentaires de revue croisee `review-tp1.x.md`. | Hors depot local | Les TP les demandent surtout comme exercice de groupe ; aucun fichier de revue externe n'est present localement. |
| Preuve visuelle du passage CI distant. | Hors depot local | `docs/ci-validation.md` prevoit de l'ajouter apres creation de la PR. |

Conclusion : le contenu documentaire local est complet pour les TP 1.3 a 1.7. Les seuls elements non verifies sont proceduraux et dependent d'une pull request ou d'une revue croisee externe.
