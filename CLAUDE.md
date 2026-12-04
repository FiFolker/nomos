# Nomos

Normes de code communes à tous les projets d'Elouan (voir `README.md`). Dépôt **public** : aucun secret, aucune donnée personnelle, aucun nom de client ni de proche, même dans un commentaire.

## Repères

- `bin/nomos.mjs` : la commande, qui renvoie vers `sizes.mjs`, `duplication.mjs` et `check.mjs` ; `config.mjs` lit le champ `nomos` du `package.json` du projet.
- `eslint.mjs` : les règles ESLint communes (`rules`, `typescriptRules`, `scripts`).
- `.github/workflows/check.yml` : la CI réutilisable (`workflow_call`).

## Règles

- Code en anglais, messages et commentaires en français.
- Nomos s'applique à lui-même : `npm test`, puis `node bin/nomos.mjs check`.
- Une règle n'entre ici que si elle vaut pour **tous** les projets, quel que soit le framework. Une règle propre à une stack (contrôles natifs interdits en Vue ou en JSX, tokens de couleur) reste dans le projet.
- Deux niveaux, `base` (par défaut) et `full` : une vérification qui coûte du temps de développement va au `full`, jamais au `base`.
- Versions : un tag `vX.Y.Z` par version, jamais déplacé ; le tag `v2` suit la dernière 2.x (pour la CI). Durcir une règle ou renommer quelque chose = version majeure suivante. Publier : monter `version` dans `package.json`, commit, `git tag vX.Y.Z`, `git tag -f v2`, `git push origin vX.Y.Z` puis `git push -f origin v2` (seul `v2` bouge).
- Le hook global de Claude Code (`~/.claude/hooks/nomos.mjs`, hors dépôt) importe `bin/sizes.mjs` depuis ce dossier : ne pas le déplacer ni renommer `countCodeLines` sans mettre le hook à jour.
- Chaque règle dit pourquoi elle existe, avec la date et ce qui l'a fait naître.

## Suivi

Issues GitHub (`gh issue list`, dépôt public `FiFolker/nomos`).
