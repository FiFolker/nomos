import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countCodeLines, judge, LIMIT, updatedCeilings } from './sizes.mjs'

test('les lignes vides et les commentaires ne comptent pas', () => {
  const text = ['// un commentaire', '', 'const a = 1', '/* bloc', '   sur deux lignes */', 'const b = 2 /* fin */', '<!-- html -->', '<div />'].join('\n')
  assert.equal(countCodeLines(text), 3)
})

test('du code après la fin d’un commentaire de bloc compte', () => {
  assert.equal(countCodeLines('/* note */ const a = 1'), 1)
})

test('un fichier au-dessus de la limite sans plafond est une faute', () => {
  const { faults } = judge({ 'a.ts': LIMIT + 1 }, {})
  assert.equal(faults.length, 1)
})

test('un plafond peut baisser mais pas monter', () => {
  assert.equal(judge({ 'a.ts': 600 }, { 'a.ts': 600 }).faults.length, 0)
  assert.equal(judge({ 'a.ts': 601 }, { 'a.ts': 600 }).faults.length, 1)
  assert.deepEqual(updatedCeilings({ 'a.ts': 550, 'b.ts': 700 }, { 'a.ts': 600, 'b.ts': 650 }), { 'a.ts': 550 })
})

test('un fichier redescendu sous la limite perd son plafond', () => {
  assert.deepEqual(updatedCeilings({ 'a.ts': 300 }, { 'a.ts': 600 }), {})
})
