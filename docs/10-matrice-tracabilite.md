# 10. Matrice de tracabilite

_Derniere mise a jour : 2026-05-12_

Cette matrice croise les 13 exigences fonctionnelles et les 8 exigences non fonctionnelles du CDC SupEvents avec les modules, sections DCT et ADR qui les couvrent. Elle sert a verifier rapidement qu'aucune exigence importante n'est orpheline.

## 10.1 Matrice principale

| Ref. | Intitule court | Module(s) | Section(s) DCT | ADR |
|---|---|---|---|---|
| EF01 | Gestion evenements | EventModule, NotificationModule | §6.1, §6.4 `EVENT`, §8 endpoints evenement, §9.1 event.cancelled | ADR-001 |
| EF02 | Catalogue public | EventModule | §6.1, §6.4 `EVENT`, §8 `GET /events`, §9.2 PERF-01 | Aucun ADR |
| EF03 | Jauge limitee | EventModule, TicketModule | §6.4 `EVENT`, `TICKET`, §7.1, §8 creation ticket | ADR-002, ADR-003 |
| EF04 | Types de tickets | EventModule, TicketModule | §6.4 `TICKET_TYPE`, §7.1, §8 creation ticket | ADR-002 |
| EF05 | Inscription payante | TicketModule, PaymentModule | §6.2 inscription payante, §7.1, §7.2, §8 paiement, §9.1 | ADR-002, ADR-003 |
| EF06 | Billet QR code | TicketModule | §6.4 `TICKET`, §7.1, §8 consultation ticket | ADR-003 |
| EF07 | Confirmation email | NotificationModule | §6.2, §7.3, §8 `ticket.confirmed`, §9.1 | ADR-001 |
| EF08 | Rappels automatises | NotificationModule | §6.1 worker, §7.3, §9.3 notifications de service | ADR-001 |
| EF09 | Notification annulation | EventModule, NotificationModule | §8 `event.cancelled`, §7.3, §9.1 | ADR-001 |
| EF10 | Dashboard organisateur | EventModule, PaymentModule | §8 endpoints KPI, §6.4 `TICKET`, `PAYMENT` | Aucun ADR |
| EF11 | Export CSV | EventModule, TicketModule | §8 export participants, §6.3 S3/MinIO, §9.3 RGPD | Aucun ADR |
| EF12 | Authentification SSO | AuthModule, UserModule | §6.2 authentification SSO, §6.4 `USER`, `REFRESH_TOKEN`, §8 auth | ADR-003 |
| EF13 | Validation organisateur | UserModule | §6.4 `ORGANIZER`, §8 endpoints admin, §5 perimetre | Aucun ADR |
| ENF01 | Performance 500 ms | EventModule, TicketModule, PaymentModule | §9.2 PERF-01 et PERF-03, §6.3, §8 rate limiting | ADR-002, ADR-003 |
| ENF02 | Disponibilite 99,5 % | Backend API, NotificationModule | §6.3, §9.2 PERF-02, budget d'erreur | ADR-001 |
| ENF03 | Securite RGPD PCI | AuthModule, PaymentModule, UserModule | §6.4 donnees sensibles, §8 webhook HMAC, §9.1, §9.3 | ADR-003 |
| ENF04 | Accessibilite WCAG | Front-end Web | §4 objectifs, §9.4 | Aucun ADR |
| ENF05 | Internationalisation | Front-end Web, NotificationModule | §9.4, §7.3 templates | Aucun ADR |
| ENF06 | Observabilite | Tous modules | §6.3, §8 Problem Details, §9.4 | ADR-001, ADR-003 |
| ENF07 | Maintenabilite CI/CD | Tous modules, documentation | README, §11 ADR, audit qualite, workflow CI | Aucun ADR |
| ENF08 | Scalabilite horizontale | Backend API, Worker, EventModule, TicketModule | §6.1 containers, §6.3 deploiement, §9.2 | ADR-001, ADR-002 |

## 10.2 Lecture par module

| Module | Nombre d'exigences couvertes | Lecture |
|---|---:|---|
| EventModule | 8 | Module central du catalogue et de la gestion evenementielle. |
| TicketModule | 8 | Module critique pour inscriptions, jauge et billets. |
| PaymentModule | 5 | Module concentre sur paiement, KPI et securite webhook. |
| NotificationModule | 6 | Module asynchrone pour confirmations, rappels et annulations. |
| AuthModule | 2 | Module cible sur identite et controle d'acces. |
| UserModule | 3 | Module cible sur comptes, roles et RGPD. |
| Front-end Web | 2 | Porte accessibilite et internationalisation cote interface. |

TicketModule apparait souvent mais garde une responsabilite unique : transformer une intention d'inscription en ticket metier coherent. Les exigences de catalogue restent portees par EventModule pour eviter un module fourre-tout.

## 10.3 Synthese

- Couverture EF : 13 / 13.
- Couverture ENF : 8 / 8.
- Exigences en attente : aucune exigence CDC orpheline dans cette version de conception.
- Point de vigilance : EventModule, AuthModule et UserModule sont references dans l'architecture et la matrice, mais seules trois fiches detaillees sont produites en §7. Une iteration future pourra ajouter leurs fiches completes si l'equipe souhaite etendre la conception detaillee.
