# 7. Conception detaillee par module

_Derniere mise a jour : 2026-05-13_

Cette section detaille trois modules critiques : TicketModule, PaymentModule et NotificationModule. Ils couvrent l'inscription, le paiement et les traitements asynchrones, c'est-a-dire le coeur operationnel de SupEvents.

## 7.1 TicketModule

### Responsabilite

TicketModule gere l'inscription d'un etudiant a un evenement, le cycle de vie du ticket et la garantie qu'une place ne peut pas etre consommee deux fois.

### Contrat d'interface

| Type | Contrat |
|---|---|
| Endpoint REST | `POST /api/v1/events/{eventId}/tickets` - `201`, `400`, `401`, `403`, `404`, `409`, `422`, `429`. |
| Endpoint REST | `GET /api/v1/tickets/{ticketId}` - `200`, `401`, `403`, `404`. |
| Endpoint REST | `DELETE /api/v1/tickets/{ticketId}` - `200`, `401`, `403`, `404`, `409`, `422`. |
| Endpoint REST | `POST /api/v1/tickets/{ticketId}/check-in` - `200`, `400`, `401`, `403`, `404`, `409`. |
| Evenement publie | `ticket.confirmed` sur `tickets.events.v1`. |
| Evenements consommes | `payment.failed` pour annuler un ticket pending lie a un paiement echoue ; `event.cancelled` pour annuler les tickets d'un evenement. |
| Appel sortant | EventModule, appel interne HTTP/service, pour verifier jauge et statut de publication. |
| Appel sortant | PaymentModule, appel interne HTTP/service, pour initier un PaymentIntent si le billet est payant. |
| Appel sortant | PostgreSQL, SQL/TCP `5432`, pour persister tickets, transitions d'etat et verrous de jauge. |
| Appel sortant | RabbitMQ, AMQP `5672`, pour publier les confirmations de ticket. |

### Architecture interne

```mermaid
flowchart LR
    Controller["TicketController"]
    Service["TicketService"]
    State["TicketStateMachine"]
    Allocation["SeatAllocationPolicy"]
    Repo["TicketRepository"]
    EventClient["EventModule client"]
    PaymentClient["PaymentModule client"]
    Publisher["TicketEventPublisher"]
    DB["PostgreSQL"]
    MQ["RabbitMQ"]

    Controller --> Service
    Service --> State
    Service --> Allocation
    Service --> Repo
    Service --> EventClient
    Service --> PaymentClient
    Service --> Publisher
    Repo --> DB
    Publisher --> MQ
```

Lecture : `TicketService` orchestre la creation, mais la logique de statut est isolee dans `TicketStateMachine`. `SeatAllocationPolicy` encapsule le choix de verrouillage documente par ADR-002.

### Algorithme critique : allocation de la derniere place

```text
Entrer eventId, userId, ticketTypeId, idempotencyKey
Ouvrir une transaction PostgreSQL
Verifier que l'utilisateur n'a pas deja un ticket confirmed ou pending pour cet evenement
Lire l'evenement et le type de billet avec SELECT FOR UPDATE
Compter les tickets confirmed et pending non expires
Si la jauge est atteinte, retourner 409 ticket-sold-out
Creer un ticket status=pending avec expiration courte
Si le billet est gratuit, passer le ticket en confirmed et publier ticket.confirmed
Si le billet est payant, demander la creation d'un PaymentIntent
Committer la transaction
Retourner le ticket et, si besoin, le client_secret Stripe
```

Decision : le verrou pessimiste est retenu pour la section critique de jauge. Il simplifie l'invariant metier au prix d'une contention acceptable lors des pics.

### Gestion des erreurs

| Code interne | Cause | Comportement | Code HTTP |
|---|---|---|---|
| `TICKET_DUPLICATE` | L'utilisateur a deja un ticket actif pour cet evenement. | Retourner l'etat existant si meme cle d'idempotence, sinon refuser. | 409 |
| `EVENT_SOLD_OUT` | Jauge atteinte au moment du verrou. | Refuser la creation et proposer la liste d'attente si active. | 409 |
| `PAYMENT_INIT_FAILED` | Stripe indisponible lors de l'initiation. | Annuler le ticket pending ou le laisser expirant selon etat transactionnel. | 502 |
| `TICKET_ALREADY_USED` | Check-in demande sur un ticket deja utilise. | Refuser et tracer l'incident. | 409 |
| `TICKET_NOT_CANCELLABLE` | Annulation hors delai ou apres usage. | Retourner une violation de regle metier. | 422 |

### Cas limites

**Double clic sur "S'inscrire"**  
Decision retenue : utiliser une cle d'idempotence par tentative client. Une seconde requete avec la meme cle retourne le ticket cree par la premiere.

**Derniere place disponible**  
Decision retenue : verrouiller l'evenement et le type de billet avec `SELECT FOR UPDATE`, puis compter les tickets actifs dans la meme transaction.

**Annulation apres paiement capture**  
Decision retenue : passer le ticket en `cancelled`, emettre une demande de remboursement cote PaymentModule et garder une trace comptable non nominative si droit a l'oubli.

### Decisions structurantes

- Voir [ADR-002](../11-decisions-architecture/ADR-002-verrou-pessimiste-jauge.md) sur la gestion de la concurrence.
- Voir [ADR-003](../11-decisions-architecture/ADR-003-idempotence-ecritures.md) sur l'idempotence.

## 7.2 PaymentModule

### Responsabilite

PaymentModule orchestre Stripe, verifie les webhooks, maintient l'etat de paiement et publie les evenements utiles aux autres modules.

### Contrat d'interface

| Type | Contrat |
|---|---|
| Endpoint REST | `POST /api/v1/payments/{ticketId}/intent` - `200`, `201`, `401`, `403`, `404`, `409`, `502`. |
| Endpoint REST | `POST /api/v1/payments/webhook` - `200`, `400`, `401`, `409`. Authentification par `Stripe-Signature`, sans JWT. |
| Evenements publies | `payment.failed` sur `payments.events.v1` ; `ticket.confirmed` sur `tickets.events.v1` apres capture reussie. |
| Evenements consommes | Aucun evenement metier dans la version initiale. |
| Appel sortant | Stripe HTTPS API `443`, pour creer ou recuperer un PaymentIntent avec cle d'idempotence. |
| Appel sortant | PostgreSQL, SQL/TCP `5432`, pour persister paiements, transitions de ticket et references Stripe. |
| Appel sortant | Redis `6379`, pour dedupliquer temporairement les webhooks ou intentions traitees. |
| Appel sortant | RabbitMQ, AMQP `5672`, pour publier `payment.failed` et `ticket.confirmed`. |

### Architecture interne

```mermaid
flowchart TB
    Controller["PaymentController"]
    Webhook["StripeWebhookController"]
    Service["PaymentService"]
    Signature["StripeSignatureVerifier"]
    StripeAdapter["StripeAdapter"]
    Idempotency["IdempotencyStore"]
    Repo["PaymentRepository"]
    Publisher["PaymentEventPublisher"]
    DB["PostgreSQL"]
    Redis["Redis"]
    Stripe["Stripe"]
    MQ["RabbitMQ"]

    Controller --> Service
    Webhook --> Signature
    Webhook --> Service
    Service --> StripeAdapter
    Service --> Idempotency
    Service --> Repo
    Service --> Publisher
    StripeAdapter --> Stripe
    Idempotency --> Redis
    Repo --> DB
    Publisher --> MQ
```

Lecture : la verification de signature est separee du traitement metier afin d'eviter toute confusion avec l'authentification JWT. Les webhooks sont idempotents par identifiant Stripe et par etat final deja persiste.

### Algorithme critique : traitement du webhook Stripe

```text
Recevoir payload brut et header Stripe-Signature
Verifier la signature HMAC avec le secret webhook
Extraire event.id, type et payment_intent
Verifier en Redis ou PostgreSQL si event.id a deja ete traite
Si deja traite, retourner 200 sans effet secondaire
Charger le paiement par stripe_payment_intent_id
Si type = payment_intent.succeeded, passer payment=captured et ticket=confirmed
Publier ticket.confirmed
Si type = payment_intent.payment_failed, passer payment=failed
Publier payment.failed
Enregistrer event.id comme traite
Retourner 200
```

Decision : la reponse HTTP 200 est renvoyee aux replays deja traites afin que Stripe cesse de retenter, tout en preservant l'idempotence interne.

### Gestion des erreurs

| Code interne | Cause | Comportement | Code HTTP |
|---|---|---|---|
| `STRIPE_SIGNATURE_INVALID` | Signature HMAC absente ou invalide. | Rejeter sans traitement metier. | 401 |
| `PAYMENT_INTENT_NOT_FOUND` | Webhook reference un paiement inconnu. | Tracer, repondre 409 et declencher reconciliation. | 409 |
| `STRIPE_TIMEOUT` | Stripe ne repond pas a la creation PaymentIntent. | Retourner une erreur temporaire et conserver la tentative idempotente. | 504 |
| `WEBHOOK_REPLAY` | Evenement Stripe deja traite. | Retourner 200 sans effet secondaire. | 200 |
| `PAYMENT_STATE_CONFLICT` | Transition incoherente, par exemple refund sur payment failed. | Refuser la transition et alerter. | 409 |

### Cas limites

**Webhook Stripe recu deux fois**  
Decision retenue : deduplication par `event.id` Stripe et verification de l'etat de paiement avant toute mutation.

**Paiement capture sans ticket associe**  
Decision retenue : marquer l'incident comme `orphan_payment`, conserver la reference Stripe et ouvrir une reconciliation manuelle.

**Timeout Stripe apres creation cote Stripe**  
Decision retenue : utiliser une cle d'idempotence Stripe afin qu'un retry recupere le meme PaymentIntent au lieu d'en creer un second.

### Decisions structurantes

- Voir [ADR-003](../11-decisions-architecture/ADR-003-idempotence-ecritures.md) sur les ecritures idempotentes.
- Voir [ADR-001](../11-decisions-architecture/ADR-001-rabbitmq-broker.md) sur la publication asynchrone.

## 7.3 NotificationModule

### Responsabilite

NotificationModule transforme les evenements metier en notifications email ou in-app sans bloquer les flux synchrones d'inscription, de paiement ou d'annulation.

### Contrat d'interface

| Type | Contrat |
|---|---|
| Endpoint REST | Aucun endpoint public dans la version initiale ; le module est declenche par messages asynchrones. |
| Evenements publies | Aucun evenement metier public ; publication technique possible vers DLQ de domaine. |
| Evenements consommes | `ticket.confirmed` depuis `tickets.events.v1`, `payment.failed` depuis `payments.events.v1`, `event.cancelled` depuis `events.events.v1`. |
| Appel sortant | SendGrid HTTPS API `443`, pour envoyer les emails transactionnels. |
| Appel sortant | PostgreSQL, SQL/TCP `5432`, pour tracer les notifications, retries et statuts d'envoi. |
| Appel sortant | RabbitMQ, AMQP `5672`, pour consommer, replanifier et publier en DLQ. |

### Architecture interne

```mermaid
flowchart LR
    Consumer["RabbitConsumer"]
    Router["NotificationRouter"]
    Template["TemplateRenderer"]
    Preferences["PreferenceService"]
    Sender["SendGridAdapter"]
    Repo["NotificationRepository"]
    DLQ["DeadLetterPublisher"]
    MQ["RabbitMQ"]
    DB["PostgreSQL"]
    SendGrid["SendGrid"]

    MQ --> Consumer
    Consumer --> Router
    Router --> Preferences
    Router --> Template
    Template --> Sender
    Sender --> SendGrid
    Router --> Repo
    Repo --> DB
    Consumer --> DLQ
    DLQ --> MQ
```

Lecture : la logique de routage choisit le template selon l'evenement. Les preferences utilisateur sont consultees sans empecher les emails obligatoires de service, comme confirmation de ticket et annulation d'evenement.

### Algorithme critique : retry SendGrid et DLQ

```text
Consommer un message RabbitMQ
Verifier si messageId est deja traite
Construire la notification et le template
Appeler SendGrid
Si succes, marquer sent et ack le message
Si erreur 4xx permanente, marquer failed et ack avec trace
Si erreur 5xx ou timeout, incrementer retry_count
Si retry_count <= 5, republier avec delai exponentiel
Sinon publier vers DLQ et marquer dead_letter
```

Decision : les echecs temporaires sont retries, mais les erreurs permanentes sont archivees afin d'eviter une boucle infinie couteuse.

### Gestion des erreurs

| Code interne | Cause | Comportement | Code HTTP |
|---|---|---|---|
| `TEMPLATE_NOT_FOUND` | Template absent ou mal reference. | Envoyer en DLQ et alerter. | Non applicable |
| `SENDGRID_RATE_LIMITED` | SendGrid retourne une limite temporaire. | Retry exponentiel. | Non applicable |
| `INVALID_RECIPIENT` | Email utilisateur invalide. | Marquer failed, ne pas retry. | Non applicable |
| `MESSAGE_DUPLICATE` | Message RabbitMQ deja traite. | Ack sans renvoyer d'email. | Non applicable |
| `DLQ_PUBLISH_FAILED` | Echec de publication en DLQ. | Garder message non ack pour retry broker. | Non applicable |

### Cas limites

**SendGrid indisponible**  
Decision retenue : retry exponentiel jusqu'a 5 tentatives, puis DLQ avec alerte operationnelle.

**Utilisateur sans email valide**  
Decision retenue : marquer l'envoi en `failed`, conserver la trace et ne pas bloquer le ticket confirme.

**Evenement annule avec beaucoup d'inscrits**  
Decision retenue : traiter par batchs asynchrones afin de ne pas saturer SendGrid ni RabbitMQ.

### Decisions structurantes

- Voir [ADR-001](../11-decisions-architecture/ADR-001-rabbitmq-broker.md) sur le broker et les DLQ.

## 7.4 Catalogue des modules non detailles

Les trois fiches precedentes sont les modules detailles de cette iteration. Les modules suivants existent dans l'architecture et sont references par la matrice de tracabilite, mais leur fiche complete pourra etre ajoutee dans une iteration ulterieure.

| Module | Responsabilite synthetique | Interfaces principales |
|---|---|---|
| AuthModule | Gerer le flux OIDC, emettre les JWT applicatifs, verifier les roles et refresh tokens. | `/api/v1/auth/login`, `/api/v1/auth/callback`, `/api/v1/auth/refresh`, `/api/v1/auth/logout`. |
| EventModule | Gerer le cycle de vie des evenements, le catalogue public, les filtres, la publication et l'annulation. | `/api/v1/events`, endpoints organisateur, evenement `event.cancelled`. |
| UserModule | Gerer les profils, preferences, statut organisateur et procedures RGPD liees au compte. | Endpoints admin organisateur, donnees `USER`, `ORGANIZER`, `REFRESH_TOKEN`. |

Ces modules ne sont pas consideres orphelins : ils apparaissent dans les vues §6.1, §6.2, §6.4, dans les contrats §8 et dans la matrice §10.
