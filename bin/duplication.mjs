import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { EXTENSIONS, lireConfig } from './config.mjs'

/*
  Le copier-coller, par jscpd : pas plus de 1 % de lignes dupliquées dans le code du projet (Himeros était à 0,45 % le
  jour où la règle est née). Un bloc compte à partir de 6 lignes et 60 jetons : en dessous, c'est de la ressemblance, pas
  de la logique écrite deux fois.
*/

export const SEUIL = 1

export function duplication() {
  const { dossiers, ignorer } = lireConfig()
  if (!dossiers.length) {
    console.log('Copier-coller : aucun dossier de code à lire.')
    return 0
  }
  const paquet = createRequire(import.meta.url).resolve('jscpd/package.json')
  const jscpd = join(dirname(paquet), 'run-jscpd.js')
  const ignores = ['**/node_modules/**', '**/*.test.*', '**/*.spec.*', ...ignorer].join(',')
  const args = [jscpd, '--threshold', String(SEUIL), '--min-lines', '6', '--min-tokens', '60',
    '--pattern', `**/*.{${EXTENSIONS.join(',')}}`, '--ignore', ignores, '--reporters', 'console', ...dossiers]
  return spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1
}
