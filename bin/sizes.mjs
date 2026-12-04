import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { CEILINGS_FILE, projectFiles, readConfig } from './config.mjs'

/*
  Le cliquet des tailles de fichiers, né dans Himeros (04/12/2026) : un fichier de 1 600 lignes y avait fait planter une
  page deux fois. On compte les lignes de code, sans lignes vides ni commentaires : expliquer le pourquoi ne coûte rien.
  - au-dessus de 300 lignes de code, un avertissement : à découper quand on y retouche ;
  - au-dessus de 450, bloquant ;
  - les fichiers qui dépassaient déjà ont un plafond (`nomos-ceilings.json`) : il peut baisser, jamais monter.
    `nomos sizes --update` abaisse les plafonds des fichiers découpés (et pose ceux d'un projet qui adopte Nomos).
*/

export const WARNING = 300
export const LIMIT = 450

/** Les lignes de code : ni vides, ni seulement un commentaire (`//`, `/* … *\/`, `<!-- … -->`). */
export function countCodeLines(text) {
  let count = 0
  let openComment = null
  for (const raw of text.split('\n')) {
    const { hasCode, endsIn } = readLine(raw.trim(), openComment)
    openComment = endsIn
    if (hasCode) count++
  }
  return count
}

/** Une ligne : contient-elle du code, et finit-elle dans un commentaire ouvert ? */
function readLine(line, openAtStart) {
  let rest = line
  let open = openAtStart
  while (rest) {
    if (open) {
      const end = rest.indexOf(open)
      if (end < 0) return { hasCode: false, endsIn: open }
      rest = rest.slice(end + open.length).trim()
      open = null
      continue
    }
    if (rest.startsWith('//')) return { hasCode: false, endsIn: null }
    if (rest.startsWith('/*')) { open = '*/'; rest = rest.slice(2); continue }
    if (rest.startsWith('<!--')) { open = '-->'; rest = rest.slice(4); continue }
    return { hasCode: true, endsIn: null }
  }
  return { hasCode: false, endsIn: open }
}

/** Compare chaque fichier à son plafond (ou à la limite). */
export function judge(sizes, ceilings) {
  const faults = []
  const warnings = []
  const shrunk = []
  for (const [file, n] of Object.entries(sizes)) {
    const ceiling = ceilings[file] ?? LIMIT
    if (n > ceiling) faults.push(`${file} : ${n} lignes de code (${ceilings[file] ? `plafond ${ceiling}, il ne doit pas grossir` : `limite ${LIMIT}`}) : découpe-le.`)
    else if (ceilings[file] && n < ceilings[file]) shrunk.push(`${file} : ${n} (plafond ${ceilings[file]})`)
    else if (!ceilings[file] && n > WARNING) warnings.push(`${file} : ${n}`)
  }
  return { faults, warnings, shrunk }
}

/** Les plafonds après `--update` : les fichiers au-dessus de la limite, à leur taille du jour, sans jamais remonter. */
export function updatedCeilings(sizes, ceilings) {
  const kept = Object.entries(sizes).filter(([file, n]) => n > LIMIT && (!ceilings[file] || n <= ceilings[file]))
  return Object.fromEntries(kept.sort((a, b) => b[1] - a[1]))
}

function measure() {
  return Object.fromEntries(projectFiles(readConfig()).flatMap((file) => {
    try { return [[file, countCodeLines(readFileSync(file, 'utf8'))]] } catch { return [] }
  }))
}

function list(lines) {
  return lines.map((x) => `  ${x}`).join('\n')
}

export function sizes(args) {
  const measured = measure()
  const ceilings = existsSync(CEILINGS_FILE) ? JSON.parse(readFileSync(CEILINGS_FILE, 'utf8')) : {}
  if (args.includes('--update')) {
    const next = updatedCeilings(measured, ceilings)
    writeFileSync(CEILINGS_FILE, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`Plafonds mis à jour : ${Object.keys(next).length} fichiers au-dessus de ${LIMIT} lignes de code.`)
    return 0
  }
  const { faults, warnings, shrunk } = judge(measured, ceilings)
  if (faults.length) {
    console.error(`Fichiers trop longs :\n${list(faults)}`)
    return 1
  }
  if (warnings.length) console.log(`Au-dessus de ${WARNING} lignes de code, à découper quand on y retouche :\n${list(warnings)}`)
  if (shrunk.length) console.log(`Plus court que son plafond (nomos sizes --update pour l'abaisser) :\n${list(shrunk)}`)
  console.log(`Tailles : ${Object.keys(measured).length} fichiers, aucun au-dessus de ${LIMIT} lignes de code hors plafonds (${Object.keys(ceilings).length}).`)
  return 0
}
