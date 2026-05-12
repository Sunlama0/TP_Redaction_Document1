# 11. Decisions d'architecture

_Derniere mise a jour : 2026-05-12_

Les Architecture Decision Records conservent les choix structurants de SupEvents. Un ADR n'est pas supprime lorsqu'il devient obsolete : il est deprecie ou remplace.

| ADR | Statut | Titre | Sections impactees |
|---|---|---|---|
| [ADR-001](ADR-001-rabbitmq-broker.md) | Accepte | Utiliser RabbitMQ comme broker de messages asynchrones | §6.1, §6.2, §7.3, §8, §9 |
| [ADR-002](ADR-002-verrou-pessimiste-jauge.md) | Accepte | Utiliser un verrou pessimiste pour proteger la jauge des evenements | §6.4, §7.1, §8, §10 |
| [ADR-003](ADR-003-idempotence-ecritures.md) | Accepte | Imposer l'idempotence sur les ecritures critiques | §7.1, §7.2, §8, §9 |

## Regles de tenue

- Le titre est decisionnel et affirme le choix retenu.
- Le contexte doit etre comprehensible sans lire toute la DCT.
- Les alternatives sont credibles, pas fictives.
- Les consequences negatives et la dette acceptee sont obligatoires.
- Les sections DCT impactees sont listees explicitement.
