import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { lireConfig } from './config.mjs'
import { duplication } from './duplication.mjs'
import { tailles } from './tailles.mjs'

/*
  Tout ce qui doit passer avant de dire « c'est fait », et dans la CI. Tout est lancé, même après un échec, pour voir
  d'un coup ce qui casse.
  - socle : les tailles, le copier-coller, et les scripts lint, typecheck et test du projet s'ils existent ;
  - complet : lint, typecheck et test sont obligatoires (un script absent est un échec), plus les failles graves des
    dépendances de production (npm audit, comme Nook le faisait).
  Les tests de parcours dans un navigateur restent propres à chaque projet (un job à côté de la CI commune).
*/

const SCRIPTS = ['lint', 'typecheck', 'test']

function gestionnaire() {
  return existsSync('pnpm-lock.yaml') ? 'pnpm' : 'npm'
}

function lancer(commande, args) {
  // Sous Windows, npm et pnpm sont des scripts .cmd : il faut passer par le shell.
  const resultat = spawnSync(commande, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  return resultat.status ?? 1
}

function etapesDuNiveau({ paquet, niveau }) {
  const etapes = [['tailles', () => tailles([])], ['copier-coller', duplication]]
  const absents = []
  for (const nom of SCRIPTS) {
    if (paquet.scripts?.[nom]) etapes.push([nom, () => lancer(gestionnaire(), ['run', nom])])
    else absents.push(nom)
  }
  if (niveau === 'complet') {
    for (const nom of absents) etapes.push([nom, () => { console.error(`Niveau complet : le script « ${nom} » manque.`); return 1 }])
    const audit = gestionnaire() === 'pnpm' ? ['audit', '--prod', '--audit-level', 'high'] : ['audit', '--omit=dev', '--audit-level=high']
    etapes.push(['failles', () => lancer(gestionnaire(), audit)])
  }
  return { etapes, absents }
}

export function verifier() {
  const config = lireConfig()
  const { etapes, absents } = etapesDuNiveau(config)
  console.log(`Nomos, niveau ${config.niveau}.`)
  const echecs = []
  for (const [nom, executer] of etapes) {
    console.log(`\n── ${nom}`)
    if (executer() !== 0) echecs.push(nom)
  }
  if (config.niveau === 'socle' && absents.length) console.log(`\nScripts absents, non vérifiés (facultatifs au niveau socle) : ${absents.join(', ')}.`)
  if (echecs.length) {
    console.error(`\nÉchec : ${echecs.join(', ')}.`)
    return 1
  }
  console.log('\nTout passe.')
  return 0
}
