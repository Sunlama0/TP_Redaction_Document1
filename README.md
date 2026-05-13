# Document de Conception Technique - SupEvents

_Derniere mise a jour : 2026-05-13_

Ce depot contient la Documentation de Conception Technique (DCT) de SupEvents, plateforme de gestion d'evenements et de billetterie etudiante.

## Sommaire

| Section | Fichier |
|---|---|
| 1. Page de garde | [docs/01-page-de-garde.md](docs/01-page-de-garde.md) |
| 2. Historique des revisions | [docs/02-historique-revisions.md](docs/02-historique-revisions.md) |
| 3. Glossaire | [docs/03-glossaire.md](docs/03-glossaire.md) |
| 4. Contexte et objectifs | [docs/04-contexte-objectifs.md](docs/04-contexte-objectifs.md) |
| 5. Perimetre et limites | [docs/05-perimetre-limites.md](docs/05-perimetre-limites.md) |
| 6.1 Vue logique | [docs/06-architecture-generale/06.1-vue-logique.md](docs/06-architecture-generale/06.1-vue-logique.md) |
| 6.2 Vue des processus | [docs/06-architecture-generale/06.2-vue-processus.md](docs/06-architecture-generale/06.2-vue-processus.md) |
| 6.3 Vue de deploiement | [docs/06-architecture-generale/06.3-vue-deploiement.md](docs/06-architecture-generale/06.3-vue-deploiement.md) |
| 6.4 Vue des donnees | [docs/06-architecture-generale/06.4-vue-donnees.md](docs/06-architecture-generale/06.4-vue-donnees.md) |
| 7. Conception detaillee | [docs/07-conception-detaillee/07-modules.md](docs/07-conception-detaillee/07-modules.md) |
| 8. Interfaces et contrats d'API | [docs/08-interfaces-api.md](docs/08-interfaces-api.md) |
| 9. Exigences transverses | [docs/09-exigences-transverses.md](docs/09-exigences-transverses.md) |
| 10. Matrice de tracabilite | [docs/10-matrice-tracabilite.md](docs/10-matrice-tracabilite.md) |
| 11. Decisions d'architecture | [docs/11-decisions-architecture/README.md](docs/11-decisions-architecture/README.md) |
| 12. Annexes | [docs/12-annexes.md](docs/12-annexes.md) |
| Audit qualite | [docs/audit-qualite.md](docs/audit-qualite.md) |
| Validation CI | [docs/ci-validation.md](docs/ci-validation.md) |
| Verification completude TP | [docs/verification-completude-tp.md](docs/verification-completude-tp.md) |

## Conventions de travail

- Branches : `docs/section-XX-description`.
- Commits documentaires : `docs(section): description courte au present`.
- Commits de correction : `fix(structure|coherence|readability): description - critere`.
- Diagrammes : Mermaid integre dans les fichiers Markdown.
- Identifiants : UUID cote API, base de donnees et evenements.
- Evenements : nommes au passe, versionnes par topic, par exemple `tickets.events.v1`.

## Controle qualite

Le depot contient un workflow GitHub Actions dans [.github/workflows/docs-quality.yml](.github/workflows/docs-quality.yml). Il verifie le lint Markdown, les liens et le rendu des blocs Mermaid sur les pull requests documentaires.
