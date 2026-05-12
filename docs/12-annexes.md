# 12. Annexes

_Derniere mise a jour : 2026-05-12_

## A. Exigences du CDC

### Exigences fonctionnelles

| Ref. | Resume |
|---|---|
| EF01 | Creer, modifier, publier et supprimer des evenements. |
| EF02 | Proposer un catalogue public filtrable. |
| EF03 | Definir une jauge et bloquer l'inscription a saturation. |
| EF04 | Supporter tickets gratuits, payants et early-bird. |
| EF05 | Permettre l'inscription payante via Stripe. |
| EF06 | Emettre un billet electronique avec QR code. |
| EF07 | Envoyer une confirmation email via SendGrid. |
| EF08 | Envoyer des rappels automatises avant evenement. |
| EF09 | Notifier les inscrits en cas d'annulation ou modification majeure. |
| EF10 | Fournir un dashboard organisateur. |
| EF11 | Exporter la liste des participants au format CSV. |
| EF12 | Authentifier via SSO OIDC et gerer les roles. |
| EF13 | Valider ou revoquer le statut organisateur. |

### Exigences non fonctionnelles

| Ref. | Resume |
|---|---|
| ENF01 | p95 < 500 ms et 500 utilisateurs simultanes. |
| ENF02 | Disponibilite mensuelle >= 99,5 %. |
| ENF03 | RGPD, TLS, aucune donnee carte stockee. |
| ENF04 | WCAG 2.1 AA. |
| ENF05 | Francais et anglais. |
| ENF06 | Logs JSON, metriques et alertes. |
| ENF07 | Documentation technique et pipeline CI/CD. |
| ENF08 | Scalabilite horizontale sans refonte majeure. |

## B. Conventions d'identifiants

- Tous les identifiants metier exposes par API sont des UUID.
- Les dates API et evenements sont au format ISO 8601.
- Les noms d'evenements asynchrones sont au passe : `ticket.confirmed`, `payment.failed`, `event.cancelled`.
- Les topics RabbitMQ portent une version : `tickets.events.v1`.

## C. Liste des diagrammes Mermaid

| Fichier | Diagrammes |
|---|---|
| `06.1-vue-logique.md` | C4 Context, C4 Containers, composants Backend API |
| `06.2-vue-processus.md` | Inscription payante, echec paiement, authentification SSO |
| `06.3-vue-deploiement.md` | Deploiement cible |
| `06.4-vue-donnees.md` | ER diagram |
| `07-modules.md` | Architectures internes Ticket, Payment, Notification |
| `09-exigences-transverses.md` | Flux inscription payante, webhook Stripe |

## D. Definition of Done documentaire

- La section modifiee comporte une date de derniere mise a jour.
- Les liens internes fonctionnent.
- Les diagrammes Mermaid se rendent sans erreur.
- Les noms d'entites, modules et endpoints restent alignes avec §6.4, §7, §8 et §10.
- Toute decision contestable est tracee ou referencee dans §11.
