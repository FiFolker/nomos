# Nomos

Les normes de code communes à tous mes projets. Νόμος : la loi, la règle commune.

Ce que Nomos vérifie bloque la CI. Une règle écrite seulement dans un `CLAUDE.md` ne tient pas : c'est ce qu'un fichier de 1 600 lignes a montré dans Himeros.

## Ce qu'il y a dedans

| Commande ou fichier | Ce que ça fait |
|---|---|
| `nomos sizes` | Fichiers courts : avertissement à 300 lignes de code, blocage à 450 (sans lignes vides ni commentaires). Les fichiers déjà trop longs ont un plafond dans `nomos-ceilings.json`, qui peut baisser mais jamais monter. `nomos sizes --update` abaisse les plafonds. |
| `nomos duplication` | Copier-coller : 1 % de lignes dupliquées au plus (jscpd, blocs de 6 lignes et 60 jetons). |
| `nomos check` | Tout d'un coup, selon le niveau du projet (ci-dessous). |
| `nomos/eslint` | Les règles ESLint communes, à ajouter à la config du framework. Les bugs bloquent ; la taille des fonctions et la complexité avertissent. |
| `.github/workflows/check.yml` | La CI commune, appelée par chaque projet. |

## Deux niveaux

| | `base` (le socle, par défaut) | `full` (le complet) |
|---|---|---|
| Pour | Toutes les applis, même petites (Anthia, Linos, Hemera) | Celles qui ont des utilisateurs, des données ou de l'argent en jeu (Nook, Himeros, Insulio, DéCLICKAFé, Semi-croustillant) |
| Tailles et copier-coller | Oui | Oui |
| Règles ESLint communes | Oui | Oui |
| `lint`, `typecheck`, `test` | Lancés s'ils existent | **Obligatoires** : un script absent est un échec |
| Failles graves des dépendances (`npm audit`) | Non | Oui |

Le socle ne coûte rien tant qu'on ne dérape pas : il ne ralentit pas une petite appli, il l'empêche seulement de devenir un fichier de 1 600 lignes. Une appli qui grandit passe en `full`. Les tests de parcours dans un navigateur restent propres à chaque projet, dans un job à côté de la CI commune.

## Installer dans un projet

```bash
npm i -D "github:FiFolker/nomos#semver:^2.0.0"
```

`package.json` :

```json
"scripts": { "check": "nomos check", "sizes": "nomos sizes" },
"nomos": { "level": "base", "dirs": ["app", "server", "shared"] }
```

`nomos.dirs` est facultatif : sans lui, Nomos lit ceux qui existent parmi `src`, `app`, `server`, `shared`, `worker`, `lib`, `scripts`. `nomos.ignore` exclut des chemins (`["**/corpus/**"]`). Les tests (`*.test.*`, `*.spec.*`) ne comptent jamais. Pour qu'un projet s'en passe exprès (le hook global le rappelle sinon) : `"nomos": false`.

`eslint.config.mjs` (Nuxt) :

```js
import withNuxt from './.nuxt/eslint.config.mjs'
import { rules, typescriptRules, scripts } from 'nomos/eslint'

export default withNuxt(rules, typescriptRules, scripts)
```

Sans TypeScript : `import nomos from 'nomos/eslint'`, puis `...nomos` dans le tableau de config.

`.github/workflows/check.yml` :

```yaml
name: Vérifier
on:
  push:
    branches: [main]
  pull_request:
jobs:
  check:
    uses: FiFolker/nomos/.github/workflows/check.yml@v2
```

Un projet qui adopte Nomos avec des fichiers déjà trop longs lance `npx nomos sizes --update` une fois : leurs tailles du jour deviennent leurs plafonds, et rien ne peut plus grossir.

## Versions

Les projets suivent une version, jamais `main` : durcir une règle ne doit pas casser tous les projets le même jour.

- Le paquet : `#semver:^2.0.0`, soit la dernière 2.x. Les tags `v2.0.0`, `v2.1.0`… ne bougent jamais.
- La CI : `@v2`, un tag qui suit la dernière 2.x (comme `actions/checkout@v4`).
- Une règle plus stricte, c'est une version majeure : chaque projet monte quand il est prêt.

La 1.0 avait des noms en français (`verifier`, `tailles`, `niveau`) ; la 2.0 passe le code en anglais, l'interface reste en français.
