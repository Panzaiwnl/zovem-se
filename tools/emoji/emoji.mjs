// Writes the emoji of the picker and their names, one file per language of the interface:
//   node tools/emoji/emoji.mjs <folder with the unpacked npm packages> frontend/src/features/emoji/data
// The folder holds base/ (emojibase-data 18.0.0, MIT), ann/ (cldr-annotations-full 49.0.0) and
// der/ (cldr-annotations-derived-full 49.0.0), both from the Unicode CLDR (Unicode-3.0).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const [, , input, output] = process.argv
const read = (path) => JSON.parse(readFileSync(`${input}/${path}`, 'utf8'))
const has = (path) => existsSync(`${input}/${path}`)

// Newer ones still show as an empty box on many devices.
const newest = 15
// The groups of emojibase, in the order of the tabs. Faces and people share one.
const groups = [[0, 1], [3], [4], [6], [5], [7], [8], [9]]
// The CLDR names British English apart, but only where it differs.
const languages = { pt: ['pt'], hr: ['hr'], es: ['es'], it: ['it'], en: ['en-GB', 'en'], ja: ['ja'], fr: ['fr'] }

const all = read('base/package/en/data.json').filter((e) => e.version <= newest)
const tones = ['🏻', '🏼', '🏽', '🏾', '🏿']
// The same rule as withTone, in emoji.ts.
const withTone = (char, tone) => char.replace(/(\p{Emoji_Modifier_Base})\uFE0F?/gu, `$1${tone}`)
const takesTone = (e) => tones.every((tone, i) => e.skins?.some((s) => s.tone === i + 1 && s.emoji === withTone(e.emoji, tone)))

const list = groups.map((ids) => ids.flatMap((id) => all.filter((e) => e.group === id).sort((a, b) => a.order - b.order)))
writeFileSync(`${output}/list.json`, JSON.stringify(list.map((group) => group.map((e) => (takesTone(e) ? `+${e.emoji}` : e.emoji)))) + '\n')
const odd = list.flat().filter((e) => e.skins && !takesTone(e))
console.log(list.map((group) => group.length).join(' '), 'without the choice of tone:', odd.map((e) => e.emoji).join(' ') || 'none')

const plain = (char) => char.replaceAll('\uFE0F', '')
for (const [language, sources] of Object.entries(languages)) {
  const known = {}
  for (const source of sources.toReversed()) {
    const derived = `der/package/annotationsDerived/${source}/annotations.json`
    for (const [char, { default: words, tts }] of [
      ...Object.entries(has(derived) ? read(derived).annotationsDerived.annotations : {}),
      ...Object.entries(read(`ann/package/annotations/${source}/annotations.json`).annotations.annotations),
    ]) {
      const old = known[plain(char)]
      known[plain(char)] = { words: words ?? old?.words ?? [], name: tts?.[0] ?? old?.name }
    }
  }
  // The name, then the other words that find it.
  const names = list.map((group) =>
    group.map(({ emoji }) => {
      const { name, words } = known[plain(emoji)] ?? {}
      if (!name) throw new Error(`${language}: no name for ${emoji}`)
      return [name, ...words.filter((word) => word !== name)].join('|')
    }),
  )
  writeFileSync(`${output}/${language}.json`, JSON.stringify(names) + '\n')
}
