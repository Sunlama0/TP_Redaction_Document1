# Validation CI documentaire

_Derniere mise a jour : 2026-05-13_

## Objectif

Ce fichier trace la validation du workflow documentaire. Le workflow cible est [.github/workflows/docs-quality.yml](../.github/workflows/docs-quality.yml).

## Verifications prevues

| Verification | Outil | Statut |
|---|---|---|
| Lint Markdown | `markdownlint-cli` | OK en local. |
| Liens Markdown | Script local de verification relative | OK en local. |
| Extraction Mermaid | `scripts/validate-mermaid-blocks.mjs` | OK, 13 blocs extraits. |
| Rendu Mermaid | `@mermaid-js/mermaid-cli` | OK, 13 blocs rendus. |
| CODEOWNERS | GitHub Pull Request | A confirmer apres creation du depot distant. |

## Procedure de test PR

1. Creer une branche `docs/test-ci-validation`.
2. Modifier un fichier `.md` avec un lien volontairement invalide.
3. Ouvrir une pull request.
4. Constater l'echec du job `DCT Quality Checks`.
5. Corriger le lien.
6. Constater le passage au vert et l'ajout des reviewers CODEOWNERS.

## Resultat courant

La DCT a passe les validations locales suivantes le 2026-05-13 :

```text
npx --yes markdownlint-cli "**/*.md" --ignore node_modules
OK
node scripts/validate-mermaid-blocks.mjs
Extracted 13 Mermaid block(s).
PowerShell loop over .mermaid-tmp/*.mmd with npx --yes @mermaid-js/mermaid-cli
Rendered 13 Mermaid block(s).
git diff --check
OK
```

La preuve visuelle de pull request sera ajoutee lorsque le depot distant sera cree.
