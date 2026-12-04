import assert from 'node:assert/strict'
import { test } from 'node:test'
import { juger, LIMITE, lignesDeCode, nouveauxPlafonds } from './tailles.mjs'

test('les lignes vides et les commentaires ne comptent pas', () => {
  const texte = ['// un commentaire', '', 'const a = 1', '/* bloc', '   sur deux lignes */', 'const b = 2 /* fin */', '<!-- html -->', '<div />'].join('\n')
  assert.equal(lignesDeCode(texte), 3)
})

test('du code après la fin d’un commentaire de bloc compte', () => {
  assert.equal(lignesDeCode('/* note */ const a = 1'), 1)
})

test('un fichier au-dessus de la limite sans plafond est une faute', () => {
  const { fautes } = juger({ 'a.ts': LIMITE + 1 }, {})
  assert.equal(fautes.length, 1)
})

test('un plafond peut baisser mais pas monter', () => {
  assert.equal(juger({ 'a.ts': 600 }, { 'a.ts': 600 }).fautes.length, 0)
  assert.equal(juger({ 'a.ts': 601 }, { 'a.ts': 600 }).fautes.length, 1)
  assert.deepEqual(nouveauxPlafonds({ 'a.ts': 550, 'b.ts': 700 }, { 'a.ts': 600, 'b.ts': 650 }), { 'a.ts': 550 })
})

test('un fichier redescendu sous la limite perd son plafond', () => {
  assert.deepEqual(nouveauxPlafonds({ 'a.ts': 300 }, { 'a.ts': 600 }), {})
})
