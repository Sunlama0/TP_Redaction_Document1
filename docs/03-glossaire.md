# 3. Glossaire

_Derniere mise a jour : 2026-05-12_

| Terme | Definition contextualisee SupEvents | Premiere occurrence |
|---|---|---|
| SSO | Fournisseur d'identite de l'ecole permettant aux etudiants, organisateurs et administrateurs de se connecter sans compte local SupEvents. | §4 |
| OIDC | Protocole utilise par le SSO ecole pour transmettre une identite verifiee a SupEvents via un flux OAuth2/OpenID Connect. | §6.1 |
| RBAC | Controle d'acces par roles. SupEvents distingue au minimum `student`, `organizer` et `admin`. | §7 |
| RGPD | Reglement europeen encadrant le traitement des donnees personnelles comme email, nom, historique d'inscriptions et identifiant SSO. | §9 |
| PCI-DSS | Referentiel de securite des donnees de paiement. SupEvents reduit son perimetre en deleguant integralement la carte bancaire a Stripe. | §8 |
| Webhook | Appel HTTP entrant emis par un systeme tiers, par exemple Stripe, pour confirmer ou refuser un paiement. | §8 |
| Broker de messages | Composant RabbitMQ charge de decoupler les traitements asynchrones, notamment notifications et traitements post-paiement. | §6.1 |
| API REST | Interface HTTP versionnee exposee par SupEvents pour le front-end, les webhooks et les integrations internes. | §8 |
| Early-bird | Type de billet avec tarif preferentiel limite dans le temps ou en quantite pour un evenement. | §6.4 |
| CRUD | Operations de creation, lecture, modification et suppression appliquees aux evenements et aux comptes organisateurs. | §8 |
| SLA | Engagement contractuel de service. La DCT documente surtout des SLO mesurables, plus utiles pour la conception. | §9 |
| SLO | Objectif technique mesurable, par exemple disponibilite mensuelle de 99,5 %. | §9 |
| P95 | Percentile 95 : 95 % des requetes mesurees doivent etre sous le seuil cible, par exemple 500 ms. | §9 |
| WCAG | Referentiel d'accessibilite web. SupEvents vise WCAG 2.1 niveau AA. | §9 |
| i18n | Internationalisation : capacite de servir l'interface en francais et en anglais. | §9 |
| CI/CD | Automatisation des controles, tests, builds et deploiements. La DCT inclut une CI documentaire. | §12 |
| Ticket | Entite metier representant l'inscription d'un etudiant a un evenement. Elle porte le cycle `pending`, `confirmed`, `cancelled`, `used`. | §6.4 |
| PaymentIntent | Objet Stripe utilise pour initier et suivre le paiement sans stocker de donnees carte dans SupEvents. | §8 |
| Idempotence | Propriete garantissant qu'une operation repetee, comme un double clic ou un webhook rejoue, ne produit pas de doublon metier. | §7 |
| DLQ | Dead Letter Queue RabbitMQ recevant les messages asynchrones non traitables apres retries. | §7 |
