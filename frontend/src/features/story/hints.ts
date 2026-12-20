import { useQuery } from '@tanstack/react-query'
import type { Build, Step } from './types'

/**
 * What the words of the story mean, one file per course, written by hand:
 *
 *   @ names that need no hint
 *   words = meaning | how it sounds
 *   > episode | line | reply or repeat | the/pieces/in/order | one too many | what it means
 *
 * The last kind is a line to put together. It comes before the line, when it
 * is a reply the person can already say, or right after hearing it.
 */
const files = import.meta.glob<string>('./hints/*.txt', { query: '?raw', import: 'default' })

export interface Hints {
  /** In lower case, the words and what they mean. Names have an empty meaning. */
  meanings: Map<string, { meaning: string; sound?: string }>
  builds: (Omit<Build, 'speaker' | 'text'> & { episode: string; line: string })[]
  /** Japanese writes its words together, so it is read letter by letter. */
  unspaced: boolean
  /** The most words, or letters, that a hint has. */
  longest: number
}

const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
const word = /[\p{L}\p{N}][\p{L}\p{M}\p{N}']*/gu
const plain = (text: string) => text.toLocaleLowerCase().replace(/’/g, "'")

export function parseHints(raw: string): Hints {
  const meanings: Hints['meanings'] = new Map()
  const builds: Hints['builds'] = []
  for (const row of raw.split(/\r?\n/)) {
    if (row.startsWith('@')) {
      for (const name of row.slice(1).trim().split(/\s+/)) meanings.set(name, { meaning: '' })
    } else if (row.startsWith('>')) {
      const [episode, line, kind, words, extra, meaning] = row.slice(1).split('|').map((part) => part.trim())
      builds.push({ type: 'build', id: `${line}-build`, episode, line, reply: kind === 'reply', words: words.split('/'), extra: extra || undefined, meaning })
    } else if (row.includes(' = ')) {
      const at = row.indexOf(' = ')
      const [meaning, sound] = row.slice(at + 3).split(' | ')
      meanings.set(row.slice(0, at), { meaning, sound })
    }
  }
  const unspaced = [...meanings.keys()].some((key) => japanese.test(key))
  const longest = Math.max(0, ...[...meanings.keys()].map((key) => (unspaced ? key.length : key.split(' ').length)))
  return { meanings, builds, unspaced, longest }
}

export interface Piece {
  text: string
  meaning?: string
  sound?: string
  /** A word the hints do not know. */
  unknown?: boolean
}

/** The text in pieces, the longest ones that have a meaning. Together they are the same text. */
export function piecesOf(text: string, hints: Hints): Piece[] {
  const units = hints.unspaced
    ? Array.from(text, (letter, i) => ({ key: letter, start: i, end: i + 1 }))
    : [...plain(text).matchAll(word)].map((m) => ({ key: m[0], start: m.index, end: m.index + m[0].length }))
  const pieces: Piece[] = []
  let at = 0
  for (let i = 0; i < units.length; ) {
    let size = 1
    // Words of two sentences never go together.
    while (size < hints.longest && i + size < units.length && !/[.!?…]/.test(text.slice(units[i + size - 1].end, units[i + size].start))) size++
    const keyOf = (n: number) => units.slice(i, i + n).map((u) => u.key).join(hints.unspaced ? '' : ' ')
    while (size > 0 && !hints.meanings.has(keyOf(size))) size--
    if (size === 0) {
      const { start, end, key } = units[i++]
      if (hints.unspaced && !japanese.test(key)) continue
      if (start > at) pieces.push({ text: text.slice(at, start) })
      pieces.push({ text: text.slice(start, end), unknown: true })
      at = end
      continue
    }
    const { start } = units[i]
    const { end } = units[i + size - 1]
    const { meaning, sound } = hints.meanings.get(keyOf(size))!
    if (start > at) pieces.push({ text: text.slice(at, start) })
    pieces.push(meaning ? { text: text.slice(start, end), meaning, sound } : { text: text.slice(start, end) })
    at = end
    i += size
  }
  if (at < text.length) pieces.push({ text: text.slice(at) })
  return pieces
}

/** The steps with the lines to put together in their places. */
export function withBuilds(steps: Step[], episode: string, hints: Hints | undefined): (Step | Build)[] {
  return steps.flatMap((step): (Step | Build)[] => {
    const found = step.type === 'line' && hints?.builds.find((b) => b.episode === episode && b.line === step.id)
    if (!found) return [step]
    const build: Build = { ...found, speaker: step.speaker, text: step.text }
    return found.reply ? [build, step] : [step, build]
  })
}

/** The hints of a course. Without them, the story goes on with no words to touch. */
export function useHints(course: string) {
  const { data, isPending } = useQuery({
    queryKey: ['story-hints', course],
    queryFn: async () => {
      const file = files[`./hints/${course}.txt`]
      return file ? parseHints(await file()) : null
    },
    staleTime: Infinity,
    networkMode: 'always',
    retry: 1,
  })
  return { hints: data ?? undefined, isPending }
}
