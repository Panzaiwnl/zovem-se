import type { Card } from '../../api/decks'
import { soundOf } from '../study/sound'

/** One question of a practice round. */
export type Exercise =
  /** Hear the phrase and write it. */
  | { kind: 'listen'; card: Card }
  /** Put the words of the phrase in order. */
  | { kind: 'order'; card: Card; words: string[] }
  /** Choose the missing word. */
  | { kind: 'gap'; card: Card; before: string; after: string; answer: string; options: string[] }
  /** Match each phrase to its translation. */
  | { kind: 'match'; cards: Card[]; translations: string[] }
  /** Say the phrase out loud from its translation. */
  | { kind: 'speak'; card: Card }
  /** Write the phrase from its translation. */
  | { kind: 'write'; card: Card }
  /** Drag words into the gaps of the phrase. */
  | { kind: 'drag'; card: Card; words: string[]; slots: Slot[]; bank: string[] }
  /** Write the missing word. */
  | { kind: 'fill'; card: Card; before: string; after: string; answer: string }

/** A gap in the words of a phrase: the word at `at`, between its punctuation. */
export interface Slot {
  at: number
  lead: string
  answer: string
  trail: string
}

export type Kind = Exercise['kind']

/** The cards of an exercise, to grade each of them. */
export const cardsOf = (exercise: Exercise) => (exercise.kind === 'match' ? exercise.cards : [exercise.card])

/** Japanese has no spaces between words: the browser knows where they end. */
const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('ja', { granularity: 'word' }) : undefined
const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u

export function words(text: string) {
  if (!japanese.test(text) || !segmenter) return text.split(/\s+/).filter(Boolean)
  // Punctuation stays with the word before it, as it does between spaces.
  const out: string[] = []
  for (const { segment, isWordLike } of segmenter.segment(text.replace(/\s+/g, ''))) {
    if (isWordLike || out.length === 0) out.push(segment)
    else out[out.length - 1] += segment
  }
  return out
}

/** What goes between the words of a phrase: nothing in Japanese, a space elsewhere. */
export const separator = (parts: string[]) => (parts.some((w) => japanese.test(w)) ? '' : ' ')

/** How a phrase is put back together from its words. */
export const joined = (parts: string[]) => parts.join(separator(parts))

/** Letters and digits only, in lower case: punctuation and spaces do not count. */
const bare = (text: string, keepAccents: boolean) => {
  const lower = text.toLocaleLowerCase()
  const plain = keepAccents ? lower : lower.normalize('NFD').replace(/\p{M}/gu, '')
  return plain.replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

/**
 * How close a written answer to a card is. Japanese may also be written the way
 * it sounds, as in the pronunciation of the card, for who has no Japanese keyboard.
 */
export function check(answer: string, card: Pick<Card, 'front' | 'pronunciation'>) {
  const result = compare(answer, card.front)
  if (result !== 'wrong' || !japanese.test(card.front) || !card.pronunciation) return result
  return compare(answer, card.pronunciation) === 'wrong' ? 'wrong' : 'right'
}

/** How close a written answer is: the same, the same but for accents, or not. */
export function compare(answer: string, expected: string): 'right' | 'accents' | 'wrong' {
  if (bare(answer, true) === bare(expected, true)) return 'right'
  if (bare(answer, false) === bare(expected, false)) return 'accents'
  return 'wrong'
}

/** Share of the letters that match, from 0 to 1, for what a speech recognizer heard. */
export function likeness(heard: string, expected: string) {
  const a = bare(heard, false).replace(/ /g, '')
  const b = bare(expected, false).replace(/ /g, '')
  if (!b) return 0
  const row = Array.from({ length: a.length + 1 }, (_, i) => i)
  for (let j = 1; j <= b.length; j++) {
    let previous = row[0]
    row[0] = j
    for (let i = 1; i <= a.length; i++) {
      const here = row[i]
      row[i] = Math.min(row[i] + 1, row[i - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = here
    }
  }
  return Math.max(0, 1 - row[a.length] / b.length)
}

/** Heard close enough to count as said right. Recognizers miss short words and slang. */
export const saidRight = (heard: string, expected: string) => likeness(heard, expected) >= 0.75

/** Strips the punctuation around a word, so the gap shows "Koliko ___?" and not "Koliko ___". */
const core = (word: string) => /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(word) ?? ['', '', word, '']

function shuffle<T>(items: T[], random: () => number) {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Shuffled, but never in the right order when there is another one. */
function mixed(items: string[], random: () => number) {
  if (new Set(items).size < 2) return items
  for (;;) {
    const out = shuffle(items, random)
    if (out.join(' ') !== items.join(' ')) return out
  }
}

/** Cards fit for practice: phrases, not the letters of the alphabet. */
export const practicable = (cards: Card[]) => cards.filter((card) => !soundOf(card) && card.front.trim() !== '')

interface Options {
  /** How many questions. Infinity gives every card one. */
  size?: number
  /** Whether the browser can understand speech in this language. */
  canSpeak?: boolean
  random?: () => number
}

/**
 * A round of mixed questions on the cards of one deck. Each card comes at most
 * once outside the matching, and each kind of question only where it makes
 * sense: putting words in order needs three of them, a gap needs two.
 */
export function buildPractice(all: Card[], { size = 8, canSpeak = false, random = Math.random }: Options = {}): Exercise[] {
  const cards = shuffle(practicable(all), random)
  const out: Exercise[] = []
  const pairs = cards.filter((c) => c.translation.length <= 60).slice(0, 4)
  if (pairs.length === 4 && new Set(pairs.map((c) => c.translation)).size === 4) {
    out.push({ kind: 'match', cards: pairs, translations: shuffle(pairs.map((c) => c.translation), random) })
  }
  const allWords = [...new Set(cards.flatMap((c) => words(c.front).map((w) => core(w)[2]).filter((w) => w.length > 1)))]
  const kinds: Kind[] = ['write', 'drag', 'order', 'listen', 'fill', 'gap']
  if (canSpeak) kinds.push('speak')
  let turn = 0
  for (const card of cards) {
    if (out.length >= size) break
    const parts = words(card.front)
    // The next kind this card can be, in turn.
    for (let tries = 0; tries < kinds.length; tries++) {
      const kind = kinds[(turn + tries) % kinds.length]
      const exercise = make(kind, card, parts, allWords, random)
      if (exercise) {
        out.push(exercise)
        turn = (turn + tries + 1) % kinds.length
        break
      }
    }
  }
  // The matching game in the middle, not always first.
  if (out[0]?.kind === 'match' && out.length > 2) out.splice(Math.min(3, out.length - 1), 0, out.shift()!)
  return out
}

function make(kind: Kind, card: Card, parts: string[], allWords: string[], random: () => number): Exercise | undefined {
  switch (kind) {
    case 'order':
      return parts.length >= 3 && parts.length <= 9 ? { kind, card, words: mixed(parts, random) } : undefined
    case 'gap': {
      const slot = longest(parts)[0]
      if (parts.length < 2 || !slot) return undefined
      const { at, lead, answer, trail } = slot
      const others = shuffle(
        allWords.filter((w) => w.toLocaleLowerCase() !== answer.toLocaleLowerCase()),
        random,
      ).slice(0, 2)
      if (others.length < 2) return undefined
      return {
        kind,
        card,
        before: joined([...parts.slice(0, at), lead]).replace(/ $/, ''),
        after: joined([trail, ...parts.slice(at + 1)]).replace(/^ /, ''),
        answer,
        options: shuffle([answer, ...others], random),
      }
    }
    case 'fill': {
      const slot = longest(parts)[0]
      if (parts.length < 2 || !slot) return undefined
      return { kind, card, ...around(parts, slot), answer: slot.answer }
    }
    case 'drag': {
      if (parts.length < 3) return undefined
      // Two gaps in longer phrases, kept in the order they are said.
      const slots = longest(parts)
        .slice(0, parts.length >= 5 ? 2 : 1)
        .sort((a, b) => a.at - b.at)
      if (slots.length === 0) return undefined
      const answers = slots.map((s) => s.answer.toLocaleLowerCase())
      const others = shuffle(
        allWords.filter((w) => !answers.includes(w.toLocaleLowerCase())),
        random,
      ).slice(0, 2)
      if (others.length < 2) return undefined
      return { kind, card, words: parts, slots, bank: shuffle([...slots.map((s) => s.answer), ...others], random) }
    }
    case 'write':
      return parts.length <= 8 ? { kind, card } : undefined
    case 'listen':
      return parts.length <= 8 ? { kind, card } : undefined
    case 'speak':
      return parts.length <= 8 ? { kind, card } : undefined
    case 'match':
      return undefined
  }
}

/** The words worth hiding in a phrase, the longest first: they are the ones worth remembering. */
function longest(parts: string[]): Slot[] {
  return parts
    .map((word, at) => {
      const [, lead, answer, trail] = core(word)
      return { at, lead, answer, trail }
    })
    .filter((slot) => slot.answer.length >= 2)
    .sort((a, b) => b.answer.length - a.answer.length || a.at - b.at)
}

/** The text before and after a gap. */
function around(parts: string[], { at, lead, trail }: Slot) {
  return {
    before: joined([...parts.slice(0, at), lead]).replace(/ $/, ''),
    after: joined([trail, ...parts.slice(at + 1)]).replace(/^ /, ''),
  }
}

/** Whether a word written or placed in a gap is the one missing. Accents count. */
export const fits = (word: string, answer: string) => compare(word, answer) === 'right'
