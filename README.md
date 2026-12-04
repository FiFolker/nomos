# Nomos

Les normes de code communes à tous mes projets. Νόμος : la loi, la règle commune.

Ce que Nomos vérifie bloque la CI. Une règle écrite seulement dans un `CLAUDE.md` ne tient pas : c'est ce qu'un fichier de 1 600 lignes a montré dans Himeros.

## Ce qu'il y a dedans

| Commande ou fichier | Ce que ça fait |
|---|---|
| `nomos tailles` | Fichiers courts : avertissement à 300 lignes de code, blocage à 450 (sans lignes vides ni commentaires). Les fichiers déjà trop longs ont un plafond dans `nomos-plafonds.json`, qui peut baisser mais jamais monter. `nomos tailles --maj` abaisse les plafonds. |
| `nomos duplication` | Copier-coller : 1 % de lignes dupliquées au plus (jscpd, blocs de 6 lignes et 60 jetons). |
| `nomos verifier` | Tout d'un coup : tailles, copier-coller, puis les scripts `lint`, `typecheck` et `test` du projet s'ils existent. |
| `nomos/eslint` | Les règles ESLint communes, à ajouter à la config du framework. Les bugs bloquent ; la taille des fonctions et la complexité avertissent. |
| `.github/workflows/verifier.yml` | La CI commune, appelée par chaque projet. |

## Installer dans un projet

```bash
npm i -D github:FiFolker/nomos#v1
```

`package.json` :

```json
"scripts": { "verifier": "nomos verifier", "tailles": "nomos tailles" },
"nomos": { "dossiers": ["app", "server", "shared"] }
```

`nomos.dossiers` est facultatif : sans lui, Nomos lit ceux qui existent parmi `src`, `app`, `server`, `shared`, `worker`, `lib`, `scripts`. `nomos.ignorer` exclut des chemins (`["**/corpus/**"]`). Les tests (`*.test.*`, `*.spec.*`) ne comptent jamais.

`eslint.config.mjs` (Nuxt) :

```js
import withNuxt from './.nuxt/eslint.config.mjs'
import { regles, reglesTypescript, scripts } from 'nomos/eslint'

export default withNuxt(regles, reglesTypescript, scripts)
```

Sans TypeScript : `import nomos from 'nomos/eslint'`, puis `...nomos` dans le tableau de config.

`.github/workflows/verifier.yml` :

```yaml
name: Vérifier
on:
  push:
    branches: [main]
  pull_request:
jobs:
  verifier:
    uses: FiFolker/nomos/.github/workflows/verifier.yml@v1
```

Un projet qui adopte Nomos avec des fichiers déjà trop longs lance `npx nomos tailles --maj` une fois : leurs tailles du jour deviennent leurs plafonds, et rien ne peut plus grossir.

## Versions

Les projets suivent un tag (`#v1`), jamais `main` : durcir une règle ne doit pas casser tous les projets le même jour. Une règle plus stricte, c'est un nouveau tag, et chaque projet monte quand il est prêt.
