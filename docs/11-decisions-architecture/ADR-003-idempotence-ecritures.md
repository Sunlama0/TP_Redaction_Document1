# ADR-003 - Imposer l'idempotence sur les ecritures critiques

_Derniere mise a jour : 2026-05-12_

| Champ | Valeur |
|---|---|
| Numero | ADR-003 |
| Statut | Accepte |
| Date | 2026-05-12 |
| Auteurs | Equipe projet SupEvents |

## Contexte

SupEvents recoit des actions susceptibles d'etre repetees : double clic sur inscription, retry client, timeout reseau, webhook Stripe rejoue et messages RabbitMQ livres plusieurs fois. Sans idempotence, ces repetitions peuvent produire des tickets, paiements ou emails dupliques.

## Decision

Nous imposons une strategie d'idempotence sur toutes les ecritures critiques : creation de ticket, creation PaymentIntent, traitement webhook Stripe et consommation d'evenements RabbitMQ. Les cles d'idempotence sont stockees avec TTL lorsque le risque est temporaire et durablement lorsque l'evenement externe doit etre deduplique.

## Alternatives envisagees

### Faire confiance au client

Le front-end pourrait desactiver les boutons apres clic. Cette option est insuffisante car elle ne couvre ni les retries reseau, ni les appels concurrents, ni les webhooks.

### Gerer uniquement les contraintes UNIQUE

Les contraintes base evitent certains doublons, mais elles ne permettent pas toujours de retourner une reponse stable au client ni de dedupliquer les effets secondaires comme l'email.

### Exactly-once messaging

Chercher une garantie exactly-once dans l'infrastructure est disproportionne et ne couvre pas les appels HTTP. L'idempotence applicative reste necessaire.

## Consequences

### Positives

- Les retries deviennent surs.
- Les webhooks Stripe rejoues ne modifient pas deux fois l'etat.
- Les consommateurs RabbitMQ peuvent accepter la livraison at-least-once.

### Negatives

- Les schemas de donnees comportent des cles supplementaires.
- Les tests doivent couvrir les doublons et replays.
- La gestion des TTL Redis doit etre surveillee.

### Dette acceptee

La strategie initiale ne definit pas encore un registre centralise d'idempotence multi-service. Chaque module porte son perimetre, avec convention commune de nommage des cles.

## Liens

| Type | Reference |
|---|---|
| Sections DCT impactees | §7.1, §7.2, §8, §9 |
| ADR lies | ADR-001, ADR-002 |
