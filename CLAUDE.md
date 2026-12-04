# Nomos

Normes de code communes à tous les projets d'Elouan (voir `README.md`). Dépôt **public** : aucun secret, aucune donnée personnelle, aucun nom de client ni de proche, même dans un commentaire.

## Repères

- `bin/nomos.mjs` : la commande, qui renvoie vers `tailles.mjs`, `duplication.mjs` et `verifier.mjs` ; `config.mjs` lit le champ `nomos` du `package.json` du projet.
- `eslint.mjs` : les règles ESLint communes (`regles`, `reglesTypescript`, `scripts`).
- `.github/workflows/verifier.yml` : la CI réutilisable (`workflow_call`).

## Règles

- Nomos s'applique à lui-même : `npm test`, puis `node bin/nomos.mjs verifier`.
- Une règle n'entre ici que si elle vaut pour **tous** les projets, quel que soit le framework. Une règle propre à une stack (contrôles natifs interdits en Vue ou en JSX, tokens de couleur) reste dans le projet.
- Durcir une règle = un nouveau tag (`v2`…), jamais un changement sous un tag déjà publié : les projets suivent un tag, pas `main`.
- Chaque règle dit pourquoi elle existe, avec la date et ce qui l'a fait naître.

## Suivi

Issues GitHub (`gh issue list`, dépôt public `FiFolker/nomos`).
