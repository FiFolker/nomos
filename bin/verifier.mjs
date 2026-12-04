import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { lireConfig } from './config.mjs'
import { duplication } from './duplication.mjs'
import { tailles } from './tailles.mjs'

/*
  Tout ce qui doit passer avant de dire « c'est fait », et dans la CI : les tailles, le copier-coller, puis les scripts
  du projet qui existent (lint, typecheck, test). Tout est lancé, même après un échec, pour voir d'un coup ce qui casse.
*/

const SCRIPTS = ['lint', 'typecheck', 'test']

function lancerScript(nom) {
  const gestionnaire = existsSync('pnpm-lock.yaml') ? 'pnpm' : 'npm'
  // Sous Windows, npm et pnpm sont des scripts .cmd : il faut passer par le shell.
  const resultat = spawnSync(gestionnaire, ['run', nom], { stdio: 'inherit', shell: process.platform === 'win32' })
  return resultat.status ?? 1
}

export function verifier() {
  const { paquet } = lireConfig()
  const etapes = [['tailles', () => tailles([])], ['copier-coller', duplication]]
  for (const nom of SCRIPTS) if (paquet.scripts?.[nom]) etapes.push([nom, () => lancerScript(nom)])
  const echecs = []
  for (const [nom, lancer] of etapes) {
    console.log(`\n── ${nom}`)
    if (lancer() !== 0) echecs.push(nom)
  }
  const absents = SCRIPTS.filter((nom) => !paquet.scripts?.[nom])
  if (absents.length) console.log(`\nScripts absents du projet, non vérifiés : ${absents.join(', ')}.`)
  if (echecs.length) {
    console.error(`\nÉchec : ${echecs.join(', ')}.`)
    return 1
  }
  console.log('\nTout passe.')
  return 0
}
