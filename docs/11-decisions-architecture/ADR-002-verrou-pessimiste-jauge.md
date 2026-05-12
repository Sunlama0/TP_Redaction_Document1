# ADR-002 - Utiliser un verrou pessimiste pour proteger la jauge des evenements

_Derniere mise a jour : 2026-05-12_

| Champ | Valeur |
|---|---|
| Numero | ADR-002 |
| Statut | Accepte |
| Date | 2026-05-12 |
| Auteurs | Equipe projet SupEvents |

## Contexte

Le CDC impose des evenements a places limitees et un support de pics d'inscription. Le risque principal est la survente : deux etudiants obtiennent la derniere place en parallele. La conception doit etre fiable avant d'etre optimisee, et l'equipe doit pouvoir expliquer clairement l'invariant `tickets confirmes + pending non expires <= capacity`.

## Decision

Nous utilisons un verrou pessimiste PostgreSQL (`SELECT FOR UPDATE`) sur l'evenement et le type de billet pendant l'allocation d'une place. La creation du ticket pending et le controle de jauge s'executent dans la meme transaction.

## Alternatives envisagees

### Verrou optimiste avec retry

Cette option limite la contention et peut mieux scaler sous forte charge. Elle est ecartee pour la version initiale car elle complexifie les retries, les messages utilisateur et les tests de concurrence.

### File de reservation sequentielle

Une file unique par evenement simplifie l'ordre d'allocation. Elle est ecartee car elle rend le parcours plus asynchrone et degrade l'experience utilisateur pour les inscriptions classiques.

### Compteur Redis atomique

Un compteur Redis serait rapide, mais il introduit une deuxieme source de verite sur la jauge. Il est ecarte pour eviter les divergences entre Redis et PostgreSQL.

## Consequences

### Positives

- L'invariant de jauge est simple et testable.
- La source de verite reste PostgreSQL.
- Les erreurs de concurrence se traduisent clairement en `409 Conflict`.

### Negatives

- Les pics d'inscription peuvent creer de la contention.
- La transaction doit rester courte.
- Le dimensionnement PostgreSQL devient critique pour les ouvertures d'inscription tres populaires.

### Dette acceptee

Si SupEvents depasse le volume cible de 500 utilisateurs simultanes sur un meme evenement, une evolution vers verrou optimiste ou file d'allocation devra etre reevaluee.

## Liens

| Type | Reference |
|---|---|
| Sections DCT impactees | §6.4, §7.1, §8, §10 |
| ADR lies | ADR-003 |
