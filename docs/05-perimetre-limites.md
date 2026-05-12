# 5. Perimetre et limites

_Derniere mise a jour : 2026-05-12_

## Perimetre fonctionnel

| Dans le perimetre | Hors perimetre |
|---|---|
| Creation, modification, publication et suppression d'evenements. | Application mobile native iOS ou Android. |
| Catalogue public filtrable par categorie, date et disponibilite. | Streaming video ou diffusion live des evenements. |
| Gestion des jauges et blocage des inscriptions lorsque les places sont epuisees. | Marketplace de sponsors ou regie publicitaire. |
| Billets gratuits, payants et early-bird. | Integration avec Google Calendar, Outlook ou autres calendriers externes. |
| Inscription d'un etudiant authentifie et paiement Stripe. | Gestion comptable complete au-dela des references de paiement necessaires. |
| Emission d'un billet electronique avec QR code. | Systeme de controle physique d'acces sur site. |
| Notifications SendGrid de confirmation, rappel, annulation et modification majeure. | SMS ou notifications push mobiles natives. |
| Tableau de bord organisateur et export CSV des participants. | Data warehouse analytique avance. |
| Authentification SSO OIDC et roles etudiant, organisateur, administrateur. | Fournisseur d'identite interne a SupEvents. |
| Validation et revocation du statut organisateur par l'administrateur. | Workflow RH ou validation juridique externe. |

## Limites techniques ajoutees

| Limite technique | Justification |
|---|---|
| Migration depuis un systeme existant hors perimetre | Le CDC decrit un remplacement de processus manuels, sans base source fiable identifiee. |
| Support Internet Explorer et anciens navigateurs hors perimetre | La cible etudiante utilise des navigateurs modernes compatibles avec les standards d'accessibilite et de securite actuels. |
| Stockage de donnees carte interdit dans SupEvents | La conformite PCI-DSS est deleguee a Stripe ; SupEvents conserve uniquement les references techniques utiles. |
| Exactly-once messaging hors perimetre | RabbitMQ fournit une livraison au moins une fois ; l'idempotence applicative traite les doublons. |
| Haute disponibilite multi-region hors perimetre initial | Le SLO 99,5 % peut etre tenu par une architecture mono-region robuste avec sauvegardes et supervision. |
| Facturation legale complete hors perimetre produit | Les traces de paiement et references Stripe sont conservees, mais l'edition comptable exhaustive releve d'un systeme tiers futur. |

## Hypotheses de conception

- Le SSO ecole expose un fournisseur OIDC stable en environnement de production.
- Stripe et SendGrid sont disponibles comme services SaaS imposes.
- Le front-end web est le seul client utilisateur final pour cette version.
- Les medias d'evenement sont des images statiques stockees dans S3 ou MinIO.
- Le controle d'un billet par QR code se fait via un endpoint securise et non via une application native dediee.
