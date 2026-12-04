#!/usr/bin/env node
import { check } from './check.mjs'
import { duplication } from './duplication.mjs'
import { sizes } from './sizes.mjs'

const COMMANDS = {
  check: () => check(),
  sizes: (args) => sizes(args),
  duplication: () => duplication(),
}

const [command, ...args] = process.argv.slice(2)
const execute = COMMANDS[command]
if (!execute) {
  console.error('Usage : nomos check | nomos sizes [--update] | nomos duplication')
  process.exit(2)
}
process.exit(execute(args))
