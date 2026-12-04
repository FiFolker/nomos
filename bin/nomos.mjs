#!/usr/bin/env node
import { duplication } from './duplication.mjs'
import { tailles } from './tailles.mjs'
import { verifier } from './verifier.mjs'

const COMMANDES = {
  tailles: (args) => tailles(args),
  duplication: () => duplication(),
  verifier: () => verifier(),
}

const [commande, ...args] = process.argv.slice(2)
const lancer = COMMANDES[commande]
if (!lancer) {
  console.error('Usage : nomos verifier | nomos tailles [--maj] | nomos duplication')
  process.exit(2)
}
process.exit(lancer(args))
