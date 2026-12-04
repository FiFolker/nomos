import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readConfig } from './config.mjs'
import { duplication } from './duplication.mjs'
import { sizes } from './sizes.mjs'

/*
  Tout ce qui doit passer avant de dire « c'est fait », et dans la CI. Tout est lancé, même après un échec, pour voir
  d'un coup ce qui casse.
  - base : les tailles, le copier-coller, et les scripts lint, typecheck et test du projet s'ils existent ;
  - full : lint, typecheck et test sont obligatoires (un script absent est un échec), plus les failles graves des
    dépendances de production (npm audit, comme Nook le faisait).
  Les tests de parcours dans un navigateur restent propres à chaque projet (un job à côté de la CI commune).
*/

const SCRIPTS = ['lint', 'typecheck', 'test']

function packageManager() {
  return existsSync('pnpm-lock.yaml') ? 'pnpm' : 'npm'
}

function run(command, args) {
  // Sous Windows, npm et pnpm sont des scripts .cmd : il faut passer par le shell.
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  return result.status ?? 1
}

function stepsFor({ pkg, level }) {
  const steps = [['tailles', () => sizes([])], ['copier-coller', duplication]]
  const missing = []
  for (const name of SCRIPTS) {
    if (pkg.scripts?.[name]) steps.push([name, () => run(packageManager(), ['run', name])])
    else missing.push(name)
  }
  if (level === 'full') {
    for (const name of missing) steps.push([name, () => { console.error(`Niveau full : le script « ${name} » manque.`); return 1 }])
    const audit = packageManager() === 'pnpm' ? ['audit', '--prod', '--audit-level', 'high'] : ['audit', '--omit=dev', '--audit-level=high']
    steps.push(['failles', () => run(packageManager(), audit)])
  }
  return { steps, missing }
}

export function check() {
  const config = readConfig()
  const { steps, missing } = stepsFor(config)
  console.log(`Nomos, niveau ${config.level}.`)
  const failed = []
  for (const [name, execute] of steps) {
    console.log(`\n── ${name}`)
    if (execute() !== 0) failed.push(name)
  }
  if (config.level === 'base' && missing.length) console.log(`\nScripts absents, non vérifiés (facultatifs au niveau base) : ${missing.join(', ')}.`)
  if (failed.length) {
    console.error(`\nÉchec : ${failed.join(', ')}.`)
    return 1
  }
  console.log('\nTout passe.')
  return 0
}
