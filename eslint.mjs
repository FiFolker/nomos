/*
  Les règles ESLint communes. Chaque projet garde la base de son framework (Nuxt, Vue, React, NestJS) et ajoute
  celles-ci par-dessus :

    import { rules, typescriptRules, scripts } from 'nomos/eslint'
    export default withNuxt(rules, typescriptRules, scripts)

  En erreur (bloque la CI) : ce qui est un bug ou presque. En avertissement : la taille et la complexité, des signaux pour
  découper ce qu'on retouche, pas des lois. La taille des fichiers est vérifiée à part (`nomos sizes`).
*/

const ignoreUnderscores = { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_', caughtErrors: 'none' }

/** Pour tous les fichiers JavaScript et TypeScript. */
export const rules = {
  name: 'nomos/rules',
  rules: {
    // Des bugs, ou presque.
    'eqeqeq': ['error', 'always', { null: 'ignore' }],
    'no-var': 'error',
    'prefer-const': 'error',
    'no-unused-vars': ['error', ignoreUnderscores],
    // Un console.log est un débogage oublié. Une trace voulue : console.info, console.warn ou console.error.
    'no-console': ['error', { allow: ['info', 'warn', 'error'] }],
    // Les espaces insécables du français (« 18 h », « : ») sont voulues dans les textes.
    'no-irregular-whitespace': ['error', { skipStrings: true, skipComments: true, skipRegExps: true, skipTemplates: true }],
    // Des signaux : une fonction qui fait plusieurs choses.
    'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
    'complexity': ['warn', 20],
    'max-depth': ['warn', 4],
    'max-params': ['warn', 5],
    'max-nested-callbacks': ['warn', 4],
  },
}

/**
 * Pour les projets qui ont typescript-eslint (Nuxt l'apporte) : la règle TypeScript remplace celle de JavaScript, qui
 * se trompe sur les types.
 */
export const typescriptRules = {
  name: 'nomos/typescript',
  files: ['**/*.ts', '**/*.mts', '**/*.cts', '**/*.tsx', '**/*.vue'],
  rules: {
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': ['error', ignoreUnderscores],
    '@typescript-eslint/no-explicit-any': 'warn',
  },
}

/** Les scripts en ligne de commande écrivent dans la console : c'est leur interface. */
export const scripts = {
  name: 'nomos/scripts',
  files: ['scripts/**', 'bin/**'],
  rules: { 'no-console': 'off' },
}

export default [rules, scripts]
