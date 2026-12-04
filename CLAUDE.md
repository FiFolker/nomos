# Nomos

Normes de code communes à tous les projets d'Elouan (voir `README.md`). Dépôt **public** : aucun secret, aucune donnée personnelle, aucun nom de client ni de proche, même dans un commentaire.

## Repères

- `bin/nomos.mjs` : la commande, qui renvoie vers `tailles.mjs`, `duplication.mjs` et `verifier.mjs` ; `config.mjs` lit le champ `nomos` du `package.json` du projet.
- `eslint.mjs` : les règles ESLint communes (`regles`, `reglesTypescript`, `scripts`).
- `.github/workflows/verifier.yml` : la CI réutilisable (`workflow_call`).

## Règles

- Nomos s'applique à lui-même : `npm test`, puis `node bin/nomos.mjs verifier`.
- Une règle n'entre ici que si elle vaut pour **tous** les projets, quel que soit le framework. Une règle propre à une stack (contrôles natifs interdits en Vue ou en JSX, tokens de couleur) reste dans le projet.
- Versions : un tag `vX.Y.Z` par version, jamais déplacé ; le tag `v1` suit la dernière 1.x (pour la CI). Durcir une règle = version majeure suivante. Publier : monter `version` dans `package.json`, commit, `git tag vX.Y.Z`, `git tag -f v1`, `git push --tags --force` (seul `v1` bouge).
- Deux niveaux, `socle` (par défaut) et `complet` (`bin/config.mjs`, `bin/verifier.mjs`) : une vérification qui coûte du temps de développement va au complet, jamais au socle.
- Le hook global de Claude Code (`~/.claude/hooks/nomos.mjs`, hors dépôt) importe `bin/tailles.mjs` depuis ce dossier : ne pas le déplacer sans mettre le hook à jour.
- Chaque règle dit pourquoi elle existe, avec la date et ce qui l'a fait naître.

## Suivi

Issues GitHub (`gh issue list`, dépôt public `FiFolker/nomos`).
