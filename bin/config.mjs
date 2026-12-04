import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

/*
  Ce que Nomos lit du projet : le champ « nomos » de son package.json, tout facultatif.

    "nomos": { "level": "full", "dirs": ["app", "server", "shared"], "ignore": ["**\/corpus/**"] }

  Sans « dirs », ceux de la liste ci-dessous qui existent. Les tests ne comptent ni dans les tailles ni dans le
  copier-coller : un test répète ses mises en place, c'est voulu.

  Deux niveaux (Elouan, 04/12/2026 : « un package minimum et un package plus pour les applications plus grosses ») :
  - base (le socle, par défaut) : ce qui ne coûte rien tant qu'on ne dérape pas, pour toutes les applis, même petites ;
  - full (le complet) : pour celles qui ont des utilisateurs, des données ou de l'argent en jeu.
*/

export const LEVELS = ['base', 'full']
const USUAL_DIRS = ['src', 'app', 'server', 'shared', 'worker', 'lib', 'scripts']
export const EXTENSIONS = ['ts', 'mts', 'tsx', 'js', 'mjs', 'jsx', 'vue', 'astro']
export const TEST_FILE = /\.(test|spec)(-utils)?\.[a-z]+$/u
export const CEILINGS_FILE = 'nomos-ceilings.json'

export function readConfig() {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  const own = pkg.nomos || {}
  const level = own.level ?? 'base'
  if (!LEVELS.includes(level)) throw new Error(`nomos.level : « ${level} » inconnu (${LEVELS.join(' ou ')}).`)
  return {
    pkg,
    level,
    // Un dossier déclaré mais pas encore créé (un projet qui démarre) ne fait pas échouer jscpd.
    dirs: (own.dirs ?? USUAL_DIRS).filter((d) => existsSync(d)),
    ignore: own.ignore ?? [],
  }
}

/** Les fichiers de code suivis par git (ou nouveaux et non ignorés) dans les dossiers du projet, sans les tests. */
export function projectFiles({ dirs, ignore }) {
  if (!dirs.length) return []
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', ...dirs], { encoding: 'utf8' })
  const extension = new RegExp(`\\.(${EXTENSIONS.join('|')})$`, 'u')
  return output.split('\n').filter((f) => extension.test(f) && !TEST_FILE.test(f) && !ignore.some((glob) => matches(f, glob)))
}

/** Un motif simple : `**` pour n'importe quels dossiers, `*` pour un nom. */
function matches(file, glob) {
  const regex = glob.replace(/[.+^${}()|[\]\\]/gu, '\\$&').replace(/\*\*\//gu, '(.*/)?').replace(/\*\*/gu, '.*').replace(/\*/gu, '[^/]*')
  return new RegExp(`^${regex}$`, 'u').test(file)
}
