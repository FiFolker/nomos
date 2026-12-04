import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

/*
  Ce que Nomos lit du projet : le champ « nomos » de son package.json, tout facultatif.

    "nomos": { "niveau": "complet", "dossiers": ["app", "server", "shared"], "ignorer": ["**\/corpus/**"] }

  Sans « dossiers », ceux de la liste ci-dessous qui existent. Les tests ne comptent ni dans les tailles ni dans le
  copier-coller : un test répète ses mises en place, c'est voulu.

  Deux niveaux (Elouan, 04/12/2026 : « un package minimum et un package plus pour les applications plus grosses ») :
  - socle (par défaut) : ce qui ne coûte rien tant qu'on ne dérape pas, pour toutes les applis, même petites ;
  - complet : pour celles qui ont des utilisateurs, des données ou de l'argent en jeu.
*/

export const NIVEAUX = ['socle', 'complet']

const DOSSIERS_HABITUELS = ['src', 'app', 'server', 'shared', 'worker', 'lib', 'scripts']
export const EXTENSIONS = ['ts', 'mts', 'tsx', 'js', 'mjs', 'jsx', 'vue', 'astro']
export const TESTS = /\.(test|spec)(-utils)?\.[a-z]+$/u
export const PLAFONDS = 'nomos-plafonds.json'

export function lireConfig() {
  const paquet = JSON.parse(readFileSync('package.json', 'utf8'))
  const propre = paquet.nomos ?? {}
  const niveau = propre.niveau ?? 'socle'
  if (!NIVEAUX.includes(niveau)) throw new Error(`nomos.niveau : « ${niveau} » inconnu (${NIVEAUX.join(' ou ')}).`)
  return {
    paquet,
    niveau,
    dossiers: propre.dossiers ?? DOSSIERS_HABITUELS.filter((d) => existsSync(d)),
    ignorer: propre.ignorer ?? [],
  }
}

/** Les fichiers de code suivis par git (ou nouveaux et non ignorés) dans les dossiers du projet, sans les tests. */
export function fichiersDuProjet({ dossiers, ignorer }) {
  if (!dossiers.length) return []
  const sortie = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', ...dossiers], { encoding: 'utf8' })
  const extension = new RegExp(`\\.(${EXTENSIONS.join('|')})$`, 'u')
  return sortie.split('\n').filter((f) => extension.test(f) && !TESTS.test(f) && !ignorer.some((motif) => correspond(f, motif)))
}

/** Un motif d'ignorés simple : `**` pour n'importe quels dossiers, `*` pour un nom. */
function correspond(fichier, motif) {
  const regex = motif.replace(/[.+^${}()|[\]\\]/gu, '\\$&').replace(/\*\*\//gu, '(.*/)?').replace(/\*\*/gu, '.*').replace(/\*/gu, '[^/]*')
  return new RegExp(`^${regex}$`, 'u').test(fichier)
}
