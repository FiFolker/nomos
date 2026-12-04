import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fichiersDuProjet, lireConfig, PLAFONDS } from './config.mjs'

/*
  Le cliquet des tailles de fichiers, né dans Himeros (04/12/2026) : un fichier de 1 600 lignes y avait fait planter une
  page deux fois. On compte les lignes de code, sans lignes vides ni commentaires : expliquer le pourquoi ne coûte rien.
  - au-dessus de 300 lignes de code, un avertissement : à découper quand on y retouche ;
  - au-dessus de 450, bloquant ;
  - les fichiers qui dépassaient déjà ont un plafond (`nomos-plafonds.json`) : il peut baisser, jamais monter.
    `nomos tailles --maj` abaisse les plafonds des fichiers découpés (et pose ceux d'un projet qui adopte Nomos).
*/

export const ALERTE = 300
export const LIMITE = 450

/** Les lignes de code : ni vides, ni seulement un commentaire (`//`, `/* … *\/`, `<!-- … -->`). */
export function lignesDeCode(texte) {
  let n = 0
  let dans = null
  for (const brute of texte.split('\n')) {
    const { code, fin } = lireLigne(brute.trim(), dans)
    dans = fin
    if (code) n++
  }
  return n
}

/** Une ligne : contient-elle du code, et finit-elle dans un commentaire ouvert ? */
function lireLigne(ligne, dansAuDebut) {
  let l = ligne
  let dans = dansAuDebut
  while (l) {
    if (dans) {
      const fin = l.indexOf(dans)
      if (fin < 0) return { code: false, fin: dans }
      l = l.slice(fin + dans.length).trim()
      dans = null
      continue
    }
    if (l.startsWith('//')) return { code: false, fin: null }
    if (l.startsWith('/*')) { dans = '*/'; l = l.slice(2); continue }
    if (l.startsWith('<!--')) { dans = '-->'; l = l.slice(4); continue }
    return { code: true, fin: null }
  }
  return { code: false, fin: dans }
}

/** Compare chaque fichier à son plafond (ou à la limite). */
export function juger(tailles, plafonds) {
  const fautes = []
  const alertes = []
  const baisses = []
  for (const [f, n] of Object.entries(tailles)) {
    const plafond = plafonds[f] ?? LIMITE
    if (n > plafond) fautes.push(`${f} : ${n} lignes de code (${plafonds[f] ? `plafond ${plafond}, il ne doit pas grossir` : `limite ${LIMITE}`}) : découpe-le.`)
    else if (plafonds[f] && n < plafonds[f]) baisses.push(`${f} : ${n} (plafond ${plafonds[f]})`)
    else if (!plafonds[f] && n > ALERTE) alertes.push(`${f} : ${n}`)
  }
  return { fautes, alertes, baisses }
}

/** Les plafonds après `--maj` : les fichiers au-dessus de la limite, à leur taille du jour, sans jamais remonter. */
export function nouveauxPlafonds(tailles, plafonds) {
  const gardes = Object.entries(tailles).filter(([f, n]) => n > LIMITE && (!plafonds[f] || n <= plafonds[f]))
  return Object.fromEntries(gardes.sort((a, b) => b[1] - a[1]))
}

export function tailles(args) {
  const config = lireConfig()
  const lues = Object.fromEntries(fichiersDuProjet(config).flatMap((f) => {
    try { return [[f, lignesDeCode(readFileSync(f, 'utf8'))]] } catch { return [] }
  }))
  const plafonds = existsSync(PLAFONDS) ? JSON.parse(readFileSync(PLAFONDS, 'utf8')) : {}
  if (args.includes('--maj')) {
    const nouveaux = nouveauxPlafonds(lues, plafonds)
    writeFileSync(PLAFONDS, `${JSON.stringify(nouveaux, null, 2)}\n`)
    console.log(`Plafonds mis à jour : ${Object.keys(nouveaux).length} fichiers au-dessus de ${LIMITE} lignes de code.`)
    return 0
  }
  const { fautes, alertes, baisses } = juger(lues, plafonds)
  if (fautes.length) {
    console.error(`Fichiers trop longs :\n${fautes.map((x) => `  ${x}`).join('\n')}`)
    return 1
  }
  if (alertes.length) console.log(`Au-dessus de ${ALERTE} lignes de code, à découper quand on y retouche :\n${alertes.map((x) => `  ${x}`).join('\n')}`)
  if (baisses.length) console.log(`Plus court que son plafond (nomos tailles --maj pour l'abaisser) :\n${baisses.map((x) => `  ${x}`).join('\n')}`)
  console.log(`Tailles : ${Object.keys(lues).length} fichiers, aucun au-dessus de ${LIMITE} lignes de code hors plafonds (${Object.keys(plafonds).length}).`)
  return 0
}
