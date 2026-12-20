import { describe, expect, test } from 'vitest'
import { type Hints, parseHints, piecesOf, withBuilds } from './hints'
import { inLanguage, seasons, stepsFor, wordsOf } from './story'

const files = import.meta.glob<string>('./hints/*.txt', { query: '?raw', import: 'default', eager: true })
const languages: Record<string, string> = { pt: 'pt-BR', es: 'es-AR', en: 'en-GB', hr: 'hr', it: 'it', ja: 'ja', fr: 'fr-FR' }
const courses = seasons.flatMap((season) => season.courses.map((course) => ({ course, season })))

const small = parseHints(['@ kat', 'zovem se = me chamo', 'zovem = chamo', 'bok = oi | bók', '> one | name | reply | zovem/se/Kat | bok | Me chamo Kat.'].join('\n'))

test('the longest words with a meaning go together, and the text stays the same', () => {
  const pieces = piecesOf('Bok! Zovem se Kat.', small)
  expect(pieces).toEqual([
    { text: 'Bok', meaning: 'oi', sound: 'bók' },
    { text: '! ' },
    { text: 'Zovem se', meaning: 'me chamo', sound: undefined },
    { text: ' ' },
    { text: 'Kat' },
    { text: '.' },
  ])
})

test('a word without a hint is left as it is', () => {
  expect(piecesOf('Bok, Ana', small).at(-1)).toEqual({ text: 'Ana', unknown: true })
})

test('a reply is put together before it is said, and without hints there is nothing to do', () => {
  const line = { id: 'name', type: 'line' as const, speaker: 'kat' as const, text: { hr: 'Zovem se Kat.' } }
  expect(withBuilds([line], 'one', small).map((s) => s.id)).toEqual(['name-build', 'name'])
  expect(withBuilds([line], 'two', small)).toEqual([line])
  expect(withBuilds([line], 'one', undefined)).toEqual([line])
})

describe.each(courses)('$course', ({ course, season }) => {
  const language = languages[course.slice(3)]
  const hints: Hints = parseHints(files[`./hints/${course}.txt`] ?? '')
  const said = season.episodes.flatMap((episode) =>
    stepsFor(episode, course, true).flatMap((step) => (step.type === 'line' || step.type === 'choice' ? { episode, step, text: inLanguage(step.text, language) } : [])),
  )

  test('every word said has a hint, or is a name', () => {
    const missing = said.flatMap(({ episode, step, text }) =>
      piecesOf(text, hints).flatMap((piece) => (piece.unknown ? `${episode.id} ${step.id}: ${piece.text}` : [])),
    )
    expect(missing).toEqual([])
  })

  // A hint for the whole line would only repeat its translation.
  test('a hint is for a few words, never for more than one sentence', () => {
    for (const { text } of said) for (const piece of piecesOf(text, hints)) if (piece.meaning) expect(piece.text).not.toMatch(/[.!?…]\s/)
  })

  test('the pieces put together are the line', () => {
    for (const { text } of said) expect(piecesOf(text, hints).map((p) => p.text).join('')).toBe(text)
  })

  test('each line to put together is in its episode', () => {
    expect(hints.builds.length).toBeGreaterThan(0)
    for (const { episode, line, words, extra, meaning } of hints.builds) {
      const found = said.find((s) => s.episode.id === episode && s.step.id === line)
      expect(found?.step.type, `${episode} ${line}`).toBe('line')
      const space = hints.unspaced ? '' : ' '
      const bare = (text: string) => wordsOf(text.replace(/['’]/g, '')).replace(/ /g, hints.unspaced ? '' : ' ')
      expect(bare(found!.text), `${episode} ${line}`).toContain(bare(words.join(space)))
      expect(new Set([...words, extra]).size, `${episode} ${line}`).toBe(words.length + 1)
      expect(meaning, `${episode} ${line}`).toBeTruthy()
    }
  })
})
