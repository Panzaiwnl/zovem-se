import type { Card } from '../../api/decks'
import { type DialoguePair, says } from '../story/story'
import { soundOf } from '../study/sound'
import type { Drill } from './drills'

/** One question of a practice round. */
export type Exercise =
  /** See and hear a new phrase, with nothing to answer. */
  | { kind: 'meet'; card: Card }
  /** Choose the phrase with this meaning. */
  | { kind: 'pick'; card: Card; options: string[]; answer: string }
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
  /** Choose the reply that fits right after a line from the story. */
  | { kind: 'reply'; card: Card; line: string; lineTranslation: string; options: string[]; answer: string }
  /** Choose the phrase in the right register (street vs formal). */
  | { kind: 'tone'; card: Card; register: 'rua' | 'formal'; meaning: string; options: string[]; answer: string }
  /** Choose the street-slang equivalent of the phrase. */
  | { kind: 'slang'; card: Card; options: string[]; answer: string }
  /** Hear the phrase without text and choose what it means. */
  | { kind: 'ear'; card: Card; options: string[]; answer: string }
  /** Choose the right form among forms of the same word. */
  | { kind: 'form'; card: Card; before: string; after: string; answer: string; options: string[]; why: string }
  /** Write the right form, from the one in the dictionary. */
  | { kind: 'inflect'; card: Card; before: string; after: string; answer: string; base: string; why: string }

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

/** A mark after a space that never breaks, as in French, stays with its word. */
export function words(text: string) {
  if (!japanese.test(text) || !segmenter) return text.split(/[^\S\u00a0]+/).filter(Boolean)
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
  const plain = keepAccents ? lower : lower.normalize('NFD').replace(/\p{M}/gu, '').replace(/œ/g, 'oe')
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

export function shuffle<T>(items: T[], random: () => number) {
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
  /** Two-speaker exchanges from open episodes, for scene reply questions. */
  dialogues?: DialoguePair[]
  /** The hard points of the course, by the front of the card. */
  drills?: Record<string, Drill>
  random?: () => number
}

const contextualKinds: Kind[] = ['reply', 'tone', 'slang']

/** Natural meaning of a card: its street equivalent when it has one, else its translation. */
export const meaningOf = (card: Pick<Card, 'street_equivalent' | 'translation'>) =>
  card.street_equivalent?.trim() || card.translation.trim()

/** Unique non-empty strings, ignoring punctuation, case and accents when comparing duplicates. */
export function uniqueTexts(items: string[], forbidden: string[] = []): string[] {
  const seen = new Set(forbidden.map((f) => bare(f, false)).filter(Boolean))
  const out: string[] = []
  for (const item of items) {
    const trimmed = item.trim()
    const key = bare(trimmed, false)
    if (!trimmed || !key || seen.has(key)) continue
    seen.add(key)
    out.push(trimmed)
  }
  return out
}

/** The phrase around the word of its drill, or nothing when the word is not there. */
function gapOf(card: Card, drill: Drill) {
  const parts = words(card.front)
  const slot = slotsOf(parts).find((s) => s.answer === drill.answer)
  return slot && around(parts, slot)
}

export function choosing(card: Card, drill: Drill, random: () => number): Exercise | undefined {
  const gap = gapOf(card, drill)
  return gap && { kind: 'form', card, ...gap, answer: drill.answer, options: shuffle([drill.answer, ...drill.wrong], random), why: drill.why }
}

export function inflecting(card: Card, drill: Drill): Exercise | undefined {
  const gap = gapOf(card, drill)
  return gap && { kind: 'inflect', card, ...gap, answer: drill.answer, base: drill.base, why: drill.why }
}

/** Whole phrases from memory, after their hard point was practised. */
const recalling: Kind[] = ['order', 'listen', 'write']

/**
 * A deck about one hard point, such as an ending. Each card first asks to tell
 * its form from the others. Then they all come back, and the person writes the
 * form or the whole phrase. A quick round goes through the same three steps.
 */
function buildFocus(cards: Card[], drills: Record<string, Drill>, size: number, random: () => number): Exercise[] {
  const choose = (card: Card) => choosing(card, drills[card.front], random)
  const inflect = (card: Card) => inflecting(card, drills[card.front])
  const recall = (card: Card, turn: number) => {
    const parts = words(card.front)
    for (let i = 0; i < recalling.length; i++) {
      const exercise = make(recalling[(turn + i) % recalling.length], card, parts, cards, [], [], random)
      if (exercise) return exercise
    }
  }
  const made = (list: (Exercise | undefined)[]) => list.flatMap((exercise) => exercise ?? [])
  if (size < cards.length * 2) {
    const asked = cards.slice(0, size)
    const third = Math.ceil(asked.length / 3)
    return made(asked.map((card, i) => (i < third ? choose(card) : i < third * 2 ? inflect(card) : recall(card, i))))
  }
  const again = shuffle(cards, random)
  return made([...cards.map(choose), ...again.map((card, i) => (i % 2 === 0 ? inflect(card) : recall(card, (i - 1) / 2)))])
}

/**
 * A round of mixed questions on the cards of one deck. Each card comes at most
 * once outside the matching, and each kind of question only where it makes
 * sense: putting words in order needs three of them, a gap needs two.
 */
export function buildPractice(
  all: Card[],
  { size = 8, canSpeak = false, dialogues = [], drills = {}, random = Math.random }: Options = {},
): Exercise[] {
  const cards = shuffle(practicable(all), random)
  // Every card has its hard point: the deck is about it.
  if (cards.length > 0 && cards.every((card) => drills[card.front])) return buildFocus(cards, drills, size, random)
  const out: Exercise[] = []
  const pairs = cards.filter((c) => c.translation.length <= 60).slice(0, 4)
  if (pairs.length === 4 && new Set(pairs.map((c) => c.translation)).size === 4) {
    out.push({ kind: 'match', cards: pairs, translations: shuffle(pairs.map((c) => c.translation), random) })
  }
  const allWords = [...new Set(cards.flatMap((c) => words(c.front).map((w) => core(w)[2]).filter((w) => w.length > 1)))]
  const kinds: Kind[] = ['write', 'drag', 'order', 'ear', 'listen', 'fill', 'gap', 'reply', 'tone', 'slang']
  if (canSpeak) kinds.push('speak')
  const usedContextual = new Set<Kind>()
  let turn = 0
  let contextTurn = 0
  let drillTurn = 0
  for (const card of cards) {
    if (out.length >= size) break
    const parts = words(card.front)
    let picked: Exercise | undefined

    // Give each street/scene kind at least one shot when an eligible card comes up.
    for (let c = 0; c < contextualKinds.length; c++) {
      const kind = contextualKinds[(contextTurn + c) % contextualKinds.length]
      if (usedContextual.has(kind)) continue
      const exercise = make(kind, card, parts, cards, allWords, dialogues, random)
      if (exercise) {
        picked = exercise
        usedContextual.add(kind)
        contextTurn = (contextTurn + c + 1) % contextualKinds.length
        break
      }
    }

    // Points of other lessons come back here, inside another subject.
    if (!picked && drills[card.front]) {
      picked = drillTurn++ % 2 === 0 ? choosing(card, drills[card.front], random) : inflecting(card, drills[card.front])
    }

    if (!picked) {
      // The next kind this card can be, in turn.
      for (let tries = 0; tries < kinds.length; tries++) {
        const kind = kinds[(turn + tries) % kinds.length]
        const exercise = make(kind, card, parts, cards, allWords, dialogues, random)
        if (exercise) {
          picked = exercise
          if (contextualKinds.includes(kind)) usedContextual.add(kind)
          turn = (turn + tries + 1) % kinds.length
          break
        }
      }
    }

    if (picked) out.push(picked)
  }
  // The matching game in the middle, not always first.
  if (out[0]?.kind === 'match' && out.length > 2) out.splice(Math.min(3, out.length - 1), 0, out.shift()!)
  return out
}

/** One question of this kind about a card, or nothing when the card does not fit it. */
export function make(
  kind: Kind,
  card: Card,
  parts: string[],
  cards: Card[],
  allWords: string[],
  dialogues: DialoguePair[],
  random: () => number,
): Exercise | undefined {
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
    case 'reply': {
      const matches = dialogues.filter((d) => says(d.reply, card.front) && !says(d.prompt, card.front))
      const pair = shuffle(matches, random)[0]
      if (!pair) return undefined
      const others = uniqueTexts(
        shuffle(
          cards.filter(
            (other) =>
              other.id !== card.id &&
              !says(pair.reply, other.front) &&
              !says(pair.prompt, other.front) &&
              compare(other.translation, card.translation) === 'wrong',
          ),
          random,
        ).map((c) => c.front),
        [card.front],
      ).slice(0, 2)
      if (others.length < 2) return undefined
      return {
        kind,
        card,
        line: pair.prompt,
        lineTranslation: pair.promptTranslation,
        answer: card.front,
        options: shuffle([card.front, ...others], random),
      }
    }
    case 'tone': {
      if (card.register !== 'rua' && card.register !== 'formal') return undefined
      const different = cards.filter((other) => other.id !== card.id && other.register !== card.register)
      const siblings = shuffle(
        different.filter((other) => compare(other.translation, card.translation) !== 'wrong'),
        random,
      )
      const rest = shuffle(
        different.filter((other) => compare(other.translation, card.translation) === 'wrong'),
        random,
      )
      const others = uniqueTexts([...siblings, ...rest].map((c) => c.front), [card.front]).slice(0, 2)
      if (others.length < 2) return undefined
      return {
        kind,
        card,
        register: card.register,
        meaning: meaningOf(card),
        answer: card.front,
        options: shuffle([card.front, ...others], random),
      }
    }
    case 'slang': {
      const slang = card.street_equivalent?.trim()
      if (!slang || compare(slang, card.translation) !== 'wrong') return undefined
      const pool = cards.filter((other) => other.id !== card.id)
      const slangPool = shuffle(
        pool.map((c) => c.street_equivalent?.trim() ?? '').filter(Boolean),
        random,
      )
      const literalPool = shuffle(
        pool.map((c) => c.translation.trim()).filter(Boolean),
        random,
      )
      const others = uniqueTexts([...slangPool, ...literalPool], [slang, card.translation]).slice(0, 2)
      if (others.length < 2) return undefined
      return {
        kind,
        card,
        answer: slang,
        options: shuffle([slang, ...others], random),
      }
    }
    case 'ear': {
      if (parts.length > 10) return undefined
      const answer = meaningOf(card)
      const others = uniqueTexts(
        shuffle(
          cards.filter((other) => other.id !== card.id && compare(other.translation, card.translation) === 'wrong'),
          random,
        ).map(meaningOf),
        [answer, card.translation],
      ).slice(0, 2)
      if (others.length < 2) return undefined
      return {
        kind,
        card,
        answer,
        options: shuffle([answer, ...others], random),
      }
    }
    case 'write':
      return parts.length <= 8 ? { kind, card } : undefined
    case 'listen':
      return parts.length <= 8 ? { kind, card } : undefined
    case 'speak':
      return parts.length <= 8 ? { kind, card } : undefined
    // Only in the lessons: see lesson.ts.
    case 'meet':
    case 'pick':
    // Made from the hard point of the card, not from its words.
    case 'form':
    case 'inflect':
    case 'match':
      return undefined
  }
}

/** Every word of a phrase, apart from its punctuation. */
const slotsOf = (parts: string[]): Slot[] =>
  parts.map((word, at) => {
    const [, lead, answer, trail] = core(word)
    return { at, lead, answer, trail }
  })

/** The words worth hiding in a phrase, the longest first: they are the ones worth remembering. */
function longest(parts: string[]): Slot[] {
  return slotsOf(parts)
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
