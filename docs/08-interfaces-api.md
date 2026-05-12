# 8. Interfaces et contrats d'API

_Derniere mise a jour : 2026-05-12_

## Tableau synoptique des endpoints REST

Tous les endpoints publics sont prefixes par `/api/v1/`. Les reponses d'erreur utilisent le format Problem Details RFC 7807 decrit plus bas.

| Methode | Chemin | Description | Auth | Codes retour | Dependances aval |
|---|---|---|---|---|---|
| GET | `/api/v1/auth/login` | Demarre le flux OIDC. | Public | 302, 500 | AuthModule, Redis, SSO Ecole |
| GET | `/api/v1/auth/callback` | Traite le callback OIDC et emet les tokens applicatifs. | Public + state OIDC | 200, 400, 401, 502 | AuthModule, Redis, UserModule, SSO Ecole |
| POST | `/api/v1/auth/refresh` | Renouvelle un JWT applicatif. | Refresh token | 200, 401, 409 | AuthModule, Redis |
| POST | `/api/v1/auth/logout` | Revoque le refresh token courant. | JWT | 204, 401 | AuthModule, Redis |
| GET | `/api/v1/events` | Liste le catalogue public avec filtres. | Public | 200, 400, 429 | EventModule, PostgreSQL, Redis |
| GET | `/api/v1/events/{eventId}` | Retourne le detail d'un evenement publie. | Public | 200, 404, 410 | EventModule, PostgreSQL |
| POST | `/api/v1/events` | Cree un evenement en brouillon. | JWT + role:organizer | 201, 400, 401, 403, 409 | EventModule, S3/MinIO |
| PATCH | `/api/v1/events/{eventId}` | Modifie un evenement. | JWT + role:organizer | 200, 400, 401, 403, 404, 409 | EventModule, PostgreSQL |
| POST | `/api/v1/events/{eventId}/publish` | Publie un evenement. | JWT + role:organizer | 200, 400, 401, 403, 404, 409 | EventModule, PostgreSQL |
| POST | `/api/v1/events/{eventId}/cancel` | Annule un evenement publie. | JWT + role:organizer | 202, 401, 403, 404, 409 | EventModule, RabbitMQ |
| POST | `/api/v1/events/{eventId}/tickets` | Inscrit un etudiant a un evenement. | JWT + role:student | 201, 400, 401, 403, 404, 409, 422, 429 | TicketModule, EventModule, PaymentModule, PostgreSQL |
| GET | `/api/v1/tickets/{ticketId}` | Consulte un billet. | JWT | 200, 401, 403, 404 | TicketModule, PostgreSQL |
| DELETE | `/api/v1/tickets/{ticketId}` | Annule une inscription si les regles le permettent. | JWT | 200, 401, 403, 404, 409, 422 | TicketModule, PaymentModule |
| POST | `/api/v1/tickets/{ticketId}/check-in` | Controle un billet par QR code. | JWT + role:organizer | 200, 400, 401, 403, 404, 409 | TicketModule, PostgreSQL |
| POST | `/api/v1/payments/{ticketId}/intent` | Cree ou recupere un PaymentIntent Stripe. | JWT + role:student | 200, 201, 401, 403, 404, 409, 502 | PaymentModule, Stripe, PostgreSQL |
| POST | `/api/v1/payments/webhook` | Recoit les evenements Stripe. | HMAC Stripe-Signature | 200, 400, 401, 409 | PaymentModule, Stripe, RabbitMQ, PostgreSQL |
| GET | `/api/v1/organizer/events/{eventId}/participants` | Liste les participants d'un evenement. | JWT + role:organizer | 200, 401, 403, 404 | EventModule, TicketModule |
| GET | `/api/v1/organizer/events/{eventId}/participants.csv` | Exporte les participants au format CSV. | JWT + role:organizer | 202, 401, 403, 404, 429 | EventModule, TicketModule, S3/MinIO |
| GET | `/api/v1/organizer/events/{eventId}/kpis` | Retourne les KPI d'inscription et chiffre d'affaires. | JWT + role:organizer | 200, 401, 403, 404 | EventModule, PaymentModule |
| GET | `/api/v1/admin/organizers` | Liste les demandes organisateur. | JWT + role:admin | 200, 401, 403 | UserModule |
| POST | `/api/v1/admin/organizers/{userId}/validate` | Valide le statut organisateur. | JWT + role:admin | 200, 401, 403, 404, 409 | UserModule |
| POST | `/api/v1/admin/organizers/{userId}/revoke` | Revoque le statut organisateur. | JWT + role:admin | 200, 401, 403, 404, 409 | UserModule |

## Conventions transverses

### Format des erreurs

Les erreurs HTTP suivent RFC 7807.

```json
{
  "type": "https://docs.supevents.local/errors/ticket-sold-out",
  "title": "Event capacity reached",
  "status": 409,
  "detail": "No seat remains available for this event.",
  "instance": "/api/v1/events/3bb78f7e-6a4e-4c21-88c9-7ddf012f58b1/tickets",
  "correlationId": "6c899b09-8818-40fa-a7bb-d61580b3f26a"
}
```

### Codes d'erreur metier principaux

| Code HTTP | Type | Cas |
|---|---|---|
| 400 | `invalid-request` | Payload invalide, date incoherente, filtre non supporte. |
| 401 | `unauthorized` | JWT absent, refresh token invalide, signature webhook invalide. |
| 403 | `forbidden` | Role insuffisant ou tentative d'acces a une ressource d'un autre utilisateur. |
| 404 | `not-found` | Evenement, ticket, utilisateur ou paiement introuvable. |
| 409 | `conflict` | Jauge atteinte, doublon d'inscription, PaymentIntent deja capture, contrainte UNIQUE. |
| 410 | `gone` | Evenement archive ou annule pour le catalogue public. |
| 422 | `business-rule-violation` | Annulation non autorisee, ticket deja utilise, vente early-bird expiree. |
| 429 | `rate-limited` | Trop de tentatives de creation ticket ou export CSV. |
| 502 | `upstream-unavailable` | Stripe, SendGrid ou SSO indisponible. |
| 504 | `upstream-timeout` | Delai depasse vers un service tiers. |

### Versioning

La version majeure est portee par le chemin `/api/v1`. Toute rupture de contrat public creera `/api/v2`. Les ajouts de champs optionnels restent compatibles dans `v1`.

### Rate limiting et quotas

| Surface | Limite initiale | Justification |
|---|---|---|
| Catalogue public | 120 requetes/min/IP | Eviter le scraping sans degrader l'usage normal. |
| Creation ticket | 10 requetes/min/utilisateur | Limiter double-clics et automatisation abusive. |
| Auth refresh | 30 requetes/min/utilisateur | Eviter les boucles client. |
| Webhook Stripe | Pas de limite IP fixe, verification HMAC obligatoire | Les IP Stripe peuvent evoluer ; la signature prime. |
| Export CSV | 5 exports/heure/organisateur | Limiter les traitements lourds et les fuites accidentelles. |

## Evenements asynchrones

### `ticket.confirmed`

| Champ | Valeur |
|---|---|
| Nom | `ticket.confirmed` |
| Producteur | PaymentModule apres capture Stripe ou TicketModule pour ticket gratuit confirme |
| Topic / exchange | `tickets.events.v1` |
| Consommateurs connus | NotificationModule envoie la confirmation ; EventModule met a jour les KPI si cache ; Audit log conserve la trace |
| Garantie de livraison | At-least-once |
| Idempotence | `eventId` et `ticketId` dedupliques cote consommateur |
| Strategie de retry | Exponentielle, 5 tentatives, puis DLQ `tickets.events.v1.dlq` |

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "TicketConfirmedEvent",
  "type": "object",
  "required": ["eventId", "occurredAt", "ticketId", "userId", "source", "version"],
  "properties": {
    "eventId": { "type": "string", "format": "uuid" },
    "occurredAt": { "type": "string", "format": "date-time" },
    "ticketId": { "type": "string", "format": "uuid" },
    "userId": { "type": "string", "format": "uuid" },
    "source": { "type": "string", "enum": ["TicketModule", "PaymentModule"] },
    "version": { "type": "integer", "const": 1 },
    "event": {
      "type": "object",
      "required": ["id", "title", "startsAt"],
      "properties": {
        "id": { "type": "string", "format": "uuid" },
        "title": { "type": "string" },
        "startsAt": { "type": "string", "format": "date-time" }
      }
    }
  },
  "additionalProperties": false
}
```

### `payment.failed`

| Champ | Valeur |
|---|---|
| Nom | `payment.failed` |
| Producteur | PaymentModule lorsqu'un paiement Stripe echoue, expire ou timeout |
| Topic / exchange | `payments.events.v1` |
| Consommateurs connus | TicketModule annule/libere le ticket pending ; NotificationModule informe l'etudiant ; Audit log trace l'incident |
| Garantie de livraison | At-least-once |
| Idempotence | Cle `stripePaymentIntentId` et `failureCode` |
| Strategie de retry | Lineaire 3 tentatives pour consommateurs metier, puis DLQ `payments.events.v1.dlq` |

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PaymentFailedEvent",
  "type": "object",
  "required": ["eventId", "occurredAt", "paymentId", "ticketId", "stripePaymentIntentId", "failureCode", "version"],
  "properties": {
    "eventId": { "type": "string", "format": "uuid" },
    "occurredAt": { "type": "string", "format": "date-time" },
    "paymentId": { "type": "string", "format": "uuid" },
    "ticketId": { "type": "string", "format": "uuid" },
    "stripePaymentIntentId": { "type": "string" },
    "failureCode": {
      "type": "string",
      "enum": ["card_declined", "insufficient_funds", "timeout", "webhook_replay", "unknown"]
    },
    "retryable": { "type": "boolean" },
    "version": { "type": "integer", "const": 1 }
  },
  "additionalProperties": false
}
```

### `event.cancelled`

| Champ | Valeur |
|---|---|
| Nom | `event.cancelled` |
| Producteur | EventModule lorsqu'un organisateur annule un evenement publie |
| Topic / exchange | `events.events.v1` |
| Consommateurs connus | NotificationModule envoie les emails ; PaymentModule prepare les remboursements si requis ; TicketModule passe les tickets en cancelled |
| Garantie de livraison | At-least-once |
| Idempotence | `eventId` metier plus `eventId` technique du message |
| Strategie de retry | Exponentielle 5 tentatives, DLQ `events.events.v1.dlq` |

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "EventCancelledEvent",
  "type": "object",
  "required": ["eventId", "occurredAt", "cancelledEventId", "organizerId", "reason", "version"],
  "properties": {
    "eventId": { "type": "string", "format": "uuid" },
    "occurredAt": { "type": "string", "format": "date-time" },
    "cancelledEventId": { "type": "string", "format": "uuid" },
    "organizerId": { "type": "string", "format": "uuid" },
    "reason": { "type": "string", "minLength": 1 },
    "version": { "type": "integer", "const": 1 }
  },
  "additionalProperties": false
}
```

## Coherence avec les donnees

- Tous les identifiants exposes sont des UUID, alignes avec le modele de donnees.
- Les contraintes `UNIQUE` du dictionnaire sont traduites en `409 Conflict`.
- Les champs RGPD directs ne sont pas publies dans les evenements asynchrones.
- Le webhook Stripe est protege par signature HMAC et non par JWT.
- Chaque evenement documente a au moins un consommateur explicite.
