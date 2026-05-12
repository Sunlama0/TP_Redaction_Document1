# 4. Contexte et objectifs

_Derniere mise a jour : 2026-05-12_

## Contexte technique

SupEvents remplace des processus manuels de gestion d'evenements etudiants : formulaires papier, virements bancaires, listes Excel, envois d'emails disperses et suivi manuel des participants. La plateforme doit centraliser la publication des evenements, les inscriptions, le paiement en ligne, l'emission de billets et les notifications transactionnelles.

Du point de vue conception, le systeme doit garantir un parcours d'inscription court, securise et robuste aux pics d'ouverture. Les places d'un evenement sont limitees : la coherence entre jauge, ticket et paiement est donc un invariant central. Le paiement est confie a Stripe afin que SupEvents ne manipule jamais les donnees carte. Les emails sont confies a SendGrid, tandis que l'identite est deleguee au SSO ecole via OIDC.

L'architecture doit etre orientee services et horizontalement scalable. Les flux critiques combinent appels synchrones, transactions PostgreSQL et messages asynchrones RabbitMQ. La conception doit donc rendre visibles les frontieres entre modules, les garanties d'idempotence, les strategies de retry et les preuves de couverture des exigences du cahier des charges.

## Objectifs techniques

| Objectif technique | Origine dans le CDC | Priorite |
|---|---|---|
| Offrir un catalogue public rapide et filtrable | EF02, ENF01 | Elevee |
| Garantir la coherence des places restantes lors des inscriptions concurrentes | EF03, EF05, ENF01 | Critique |
| Reduire le perimetre PCI-DSS en deleguant le paiement carte a Stripe | EF05, ENF03 | Critique |
| Envoyer les confirmations et rappels sans bloquer le parcours utilisateur | EF07, EF08, EF09 | Elevee |
| Supporter 500 utilisateurs simultanes lors des pics d'inscription | ENF01, ENF08 | Critique |
| Tenir une disponibilite mensuelle superieure ou egale a 99,5 % | ENF02 | Elevee |
| Appliquer le RGPD sur les donnees etudiants et organisateurs | ENF03 | Critique |
| Rendre l'interface conforme WCAG 2.1 AA | ENF04 | Moyenne |
| Permettre l'usage francais et anglais | ENF05 | Moyenne |
| Produire des logs, metriques et alertes exploitables | ENF06 | Elevee |
| Maintenir une documentation technique a jour et auditable | ENF07 | Elevee |

## Principes directeurs

- La DCT decrit des choix de conception, pas du code applicatif.
- Les donnees transactionnelles critiques restent dans PostgreSQL.
- Les traitements non critiques pour la latence utilisateur passent par RabbitMQ.
- Les systemes tiers imposes restent encapsules derriere des adaptateurs.
- Toute decision structurante contestable est tracee dans un ADR.
