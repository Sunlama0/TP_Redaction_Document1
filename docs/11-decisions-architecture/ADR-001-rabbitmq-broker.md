# ADR-001 - Utiliser RabbitMQ comme broker de messages asynchrones

_Derniere mise a jour : 2026-05-12_

| Champ | Valeur |
|---|---|
| Numero | ADR-001 |
| Statut | Accepte |
| Date | 2026-05-12 |
| Auteurs | Equipe projet SupEvents |

## Contexte

SupEvents doit envoyer des confirmations, rappels, notifications d'annulation et traitements post-paiement sans bloquer le parcours utilisateur. Le CDC impose un broker de messages pour les communications asynchrones. Les modules critiques doivent rester simples a operer dans un contexte pedagogique, avec des garanties suffisantes pour retries, dead letter queues et decouplage entre paiement, ticket et notification.

## Decision

Nous utilisons RabbitMQ comme broker de messages asynchrones pour la version initiale de SupEvents. Les evenements metier sont publies sur des exchanges versionnes par domaine, avec livraison at-least-once et idempotence cote consommateur.

## Alternatives envisagees

### Kafka

Kafka offre un journal durable, une forte scalabilite et un excellent support du replay. Il est ecarte pour la version initiale car il ajoute une complexite operationnelle disproportionnee au regard du volume cible et du besoin principal de files de traitement.

### Redis Streams

Redis Streams simplifie l'infrastructure si Redis est deja present. Il est ecarte car les patterns DLQ, routage par domaine, acknowledgements et supervision sont moins explicites pour l'equipe que RabbitMQ dans ce contexte.

### Appels synchrones directs

Les modules pourraient appeler directement NotificationModule. Cette option est ecartee car une panne SendGrid ou NotificationModule augmenterait la latence et pourrait faire echouer l'inscription alors que le ticket est deja confirme.

## Consequences

### Positives

- Les notifications sortent du chemin critique.
- Les retries et DLQ sont explicites.
- Les modules Ticket, Payment et Notification restent faiblement couples.
- L'architecture respecte la contrainte CDC sur l'asynchronisme.

### Negatives

- Les consommateurs doivent etre idempotents.
- L'observabilite des messages devient obligatoire.
- L'equipe doit surveiller les DLQ et les retards de consommation.

### Dette acceptee

La livraison exactly-once n'est pas fournie. La dette est acceptee et compensee par l'idempotence applicative documentee en ADR-003.

## Liens

| Type | Reference |
|---|---|
| Sections DCT impactees | §6.1, §6.2, §7.3, §8, §9 |
| ADR lies | ADR-003 |
