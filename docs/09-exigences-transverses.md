# 9. Exigences transverses

_Derniere mise a jour : 2026-05-13_

## 9.1 Securite - Analyse STRIDE

### 9.1.1 Flux inscription payante

Le flux d'inscription payante combine authentification, reservation de place, paiement Stripe et publication d'evenements. Il porte les risques les plus eleves car il modifie la jauge, manipule des donnees personnelles et depend d'un systeme tiers de paiement.

```mermaid
sequenceDiagram
    actor Student as Etudiant
    participant API as API Gateway
    participant Auth as AuthModule
    participant Ticket as TicketModule
    participant Payment as PaymentModule
    participant DB as PostgreSQL
    participant Stripe as Stripe
    participant MQ as RabbitMQ

    Student->>API: POST /events/{id}/tickets avec JWT
    API->>Auth: Verifie token et role
    Auth-->>API: Identite validee
    API->>Ticket: Cree ticket pending
    Ticket->>DB: Verrou jauge + insertion ticket
    Ticket->>Payment: Demande PaymentIntent
    Payment->>Stripe: Create PaymentIntent avec idempotency key
    Stripe-->>Payment: client_secret
    Student->>Stripe: Paiement via Stripe Elements
    Stripe->>API: Webhook payment_intent.succeeded
    API->>Payment: Verifie signature HMAC
    Payment->>DB: Confirme paiement et ticket
    Payment->>MQ: Publie ticket.confirmed
```

| Menace | Risque identifie | Mesure de defense retenue |
|---|---|---|
| S - Spoofing | Un attaquant tente de creer un ticket avec l'identite d'un autre etudiant. | JWT court signe, validation AuthModule, `userId` derive du token et jamais du body. |
| T - Tampering | Modification du montant ou du type de billet cote client. | Prix relu cote serveur depuis PostgreSQL ; PaymentIntent cree avec montant serveur. |
| R - Repudiation | Un etudiant conteste une inscription ou un paiement. | Audit log avec `correlation_id`, reference Stripe et horodatage des transitions ticket/payment. |
| I - Information Disclosure | Fuite de donnees personnelles dans les evenements asynchrones. | Payloads minimises : UUID metier, pas d'email ni nom dans `ticket.confirmed`. |
| D - Denial of Service | Bot multipliant les tentatives d'inscription lors d'un pic. | Rate limiting par utilisateur/IP, idempotence, verrou transactionnel court, monitoring p95. |
| E - Elevation of Privilege | Un etudiant appelle un endpoint organisateur ou admin. | RBAC centralise, verification de role sur chaque endpoint protege. |

### 9.1.2 Flux reception webhook Stripe

Le webhook Stripe est critique car il peut confirmer un paiement et donc un ticket. Il ne doit jamais etre traite comme un appel utilisateur authentifie par JWT.

```mermaid
sequenceDiagram
    participant Stripe as Stripe
    participant API as API Gateway
    participant Payment as PaymentModule
    participant DB as PostgreSQL
    participant MQ as RabbitMQ

    Stripe->>API: POST /api/v1/payments/webhook
    API->>Payment: Transmet payload brut + Stripe-Signature
    Payment->>Payment: Verifie HMAC et tolerance timestamp
    Payment->>DB: Recherche PaymentIntent
    alt Paiement reussi
        Payment->>DB: payment=captured et ticket=confirmed
        Payment->>MQ: Publie ticket.confirmed
    else Paiement echoue
        Payment->>DB: payment=failed et ticket=cancelled
        Payment->>MQ: Publie payment.failed
    end
```

| Menace | Risque identifie | Mesure de defense retenue |
|---|---|---|
| S - Spoofing | Un attaquant simule Stripe pour confirmer un paiement fictif. | Verification obligatoire de `Stripe-Signature` avec secret webhook. |
| T - Tampering | Payload modifie en transit pour changer le PaymentIntent. | Signature calculee sur le payload brut ; rejet si mismatch. |
| R - Repudiation | Impossible de prouver quel webhook a modifie un paiement. | Conservation de `stripe_event_id`, type d'evenement, timestamp et correlation. |
| I - Information Disclosure | Log du payload Stripe contenant des donnees inutiles. | Logs rediges avec liste blanche de champs, jamais le payload brut complet. |
| D - Denial of Service | Rejeu massif de webhooks ou appels invalides. | Idempotence par `stripe_event_id`, rate limiting technique, rejet rapide des signatures invalides. |
| E - Elevation of Privilege | Utiliser le webhook pour modifier un ticket hors paiement. | Handler limite aux transitions Payment/Ticket autorisees par machine d'etat. |

## 9.2 Performance

| Reference | Objectif mesurable | Solution technique retenue | Composants impactes | Methode de verification |
|---|---|---|---|---|
| PERF-01 | Les endpoints catalogue `GET /api/v1/events` et detail evenement repondent en p95 < 500 ms sous 500 utilisateurs simultanes. | Index PostgreSQL sur `status`, `starts_at`, `category`; cache Redis court sur filtres frequents; pagination obligatoire; CDN pour medias; compression HTTP. | EventModule, API Gateway, PostgreSQL, Redis, CDN | Test k6 en CI hebdomadaire et avant release ; alerte si p95 > 450 ms pendant 5 min. |
| PERF-02 | La plateforme atteint 99,5 % de disponibilite mensuelle hors maintenances annoncees. | Deux instances API et workers; health checks; redemarrage automatique; PostgreSQL managed avec sauvegardes; files RabbitMQ persistantes. | API Gateway, Backend API, Notification Worker, PostgreSQL, RabbitMQ | Monitoring continu uptime ; rapport mensuel ; alerte critique apres 2 min d'indisponibilite. |
| PERF-03 | Lors d'une ouverture d'inscription, 500 utilisateurs simultanes peuvent tenter de reserver sans survente ni erreur 5xx > 1 %. | Verrou PostgreSQL court; idempotence; rate limiting creation ticket; pool de connexions dimensionne; messages async pour notifications. | TicketModule, PaymentModule, PostgreSQL, Redis, RabbitMQ | Test de charge Gatling ou k6 avec scenario concurrence ; assertion aucune survente et taux 5xx < 1 %. |

### Budget d'erreur

Le SLO de disponibilite retenu est 99,5 % par mois. Sur un mois de 30 jours, cela autorise 0,5 % d'indisponibilite :

```text
30 jours x 24 heures = 720 heures
720 heures x 0,005 = 3,6 heures
3,6 heures = 3 heures 36 minutes
```

Le budget d'erreur mensuel est donc de 3 h 36 min. Au-dela de 75 % consomme, les changements non critiques sont geles jusqu'a retour a un niveau de risque acceptable.

## 9.3 RGPD

### a) Registre des traitements

| Donnee personnelle | Finalite | Base legale | Duree de retention |
|---|---|---|---|
| Email | Authentification, notifications de service, confirmation de billet. | Execution du service et interet legitime. | Compte actif + 12 mois, puis anonymisation si inactif. |
| Nom et prenom | Identification dans les tableaux organisateur et billets. | Execution du service. | Compte actif + 12 mois, puis pseudonymisation. |
| Identifiant SSO | Liaison avec l'identite ecole et prevention des doublons. | Execution du service. | Duree du compte + 12 mois. |
| Historique d'inscriptions | Acces aux billets, support et statistiques d'evenement. | Execution du service et obligation de preuve. | 3 ans, puis anonymisation statistique. |
| Identifiant customer Stripe / PaymentIntent | Suivi paiement, support, remboursement et obligations comptables. | Obligation legale et execution du paiement. | 10 ans pour les traces comptables non nominatives. |
| QR code et statut de check-in | Controle d'acces a l'evenement. | Execution du service. | 12 mois apres l'evenement, puis suppression ou anonymisation. |

### b) Mecanismes de protection transverses

- TLS 1.2 minimum sur toutes les communications externes.
- Chiffrement au repos de PostgreSQL, S3/MinIO et sauvegardes.
- Hashage des refresh tokens et des secrets de QR code.
- Gestion des secrets via coffre ou variables d'environnement protegees, jamais dans le depot.
- Separation stricte des environnements developpement, test et production.
- RBAC sur les endpoints organisateur et administrateur.
- Audit logs append-only pour les operations sensibles.
- Rotation planifiee des secrets Stripe, SendGrid et OIDC.

### c) Procedures liees aux droits des personnes

| Procedure | Declencheur | Execute par | Delai contractuel | Traitement et traces conservees |
|---|---|---|---|---|
| Droit d'acces | Demande utilisateur authentifie ou demande support verifiee. | Support ou administrateur plateforme. | 30 jours maximum. | Export JSON ou CSV contenant profil, roles, inscriptions, tickets, paiements non sensibles et notifications ; trace de la demande, identite verifiee, fichier livre et date de livraison. |
| Droit a l'oubli | Demande utilisateur ou suppression de compte. | Administrateur plateforme avec validation RGPD. | 30 jours maximum. | Pseudonymisation du profil, des inscriptions et des billets ; conservation des references comptables non nominatives ; trace de la demande, champs pseudonymises et justification des donnees conservees. |
| Droit de rectification | Erreur sur nom, email ou donnees de profil. | Utilisateur si self-service, sinon support. | 30 jours maximum. | Correction locale, propagation des metadonnees utiles a Stripe et suppression ou mise a jour des contacts SendGrid si necessaire ; trace de l'ancienne valeur hachee, nouvelle valeur et auteur du changement. |

Cas tendu : si un utilisateur ayant paye demande l'oubli, SupEvents pseudonymise le compte, l'historique d'inscription et le billet. Les references de paiement necessaires aux obligations comptables sont conservees sans nom ni email directement identifiant.

## 9.4 Accessibilite, internationalisation et observabilite

| Domaine | Exigence | Mesure retenue | Verification |
|---|---|---|---|
| Accessibilite | WCAG 2.1 AA | Design system avec contrastes controles, navigation clavier, labels ARIA utiles, tests Axe. | Audit Axe en CI front-end et recette manuelle. |
| Internationalisation | Francais et anglais | Messages UI et emails externalises dans catalogues i18n ; formats dates/nombres localises. | Tests unitaires de rendu et revue linguistique. |
| Observabilite | Logs JSON, metriques, alertes | `correlation_id`, logs structures, metriques p95, taux erreur, files RabbitMQ, saturation DB. | Dashboards et alertes seuils critiques. |
