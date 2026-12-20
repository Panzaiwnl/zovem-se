import type { Card } from '../../api/decks'
import { type DialoguePair, says } from '../story/story'
import type { Drill } from './drills'
import { cardsOf, choosing, compare, type Exercise, inflecting, type Kind, make, practicable, shuffle, uniqueTexts, words } from './exercises'

/** New phrases in one part of a lesson, at most. */
export const partSize = 6
/** New phrases shown in a row, before the first question about them. */
const metTogether = 3
/** Phrases of earlier parts that come back in the next one. */
const reviewed = 3

type Drills = Record<string, Drill>

/** The whole deck is about one hard point of the language. */
const isFocus = (cards: Card[], drills: Drills) => cards.length > 0 && cards.every((card) => drills[card.front])

/** What the story teaches comes first: its list of words, then whatever else is said in it, then the rest. */
export function lessonOrder(cards: Card[], vocabulary: string[], said: string[]): Card[] {
  const listed = vocabulary.flatMap((front) => cards.find((card) => card.front === front) ?? [])
  const heard = cards.filter((card) => said.some((text) => says(text, card.front)))
  return [...new Set([...listed, ...heard, ...cards])]
}

/** Splits the phrases into parts of about the same size. A hard point stays whole. */
export function partsOf(ordered: Card[], drills: Drills = {}): Card[][] {
  const cards = practicable(ordered)
  if (cards.length === 0) return []
  if (isFocus(cards, drills)) return [cards]
  const count = Math.ceil(cards.length / partSize)
  return Array.from({ length: count }, (_, i) =>
    cards.slice(Math.round((i * cards.length) / count), Math.round(((i + 1) * cards.length) / count)),
  )
}

/** The first part with something new. When all was learned, the last one: only the server still has to know. */
export function currentPart(parts: Card[][], learned: string[]) {
  const at = parts.findIndex((part) => part.some((card) => !learned.includes(card.id)))
  return at === -1 ? Math.max(0, parts.length - 1) : at
}

/** The cards that say the same, such as "Kako si?" and "Kak si?": writing any of them is right. */
export const sameMeaning = (card: Card, cards: Card[]) =>
  cards.filter((other) => other.id === card.id || compare(other.translation, card.translation) !== 'wrong')

interface PartOptions {
  part: Card[]
  /** The phrases of the parts before this one. */
  earlier: Card[]
  /** Every phrase of the deck, for wrong answers when too few were met. */
  deck: Card[]
  /** The person already knows these phrases: straight to remembering them. */
  known?: boolean
  canSpeak?: boolean
  dialogues?: DialoguePair[]
  drills?: Drills
  random?: () => number
}

/**
 * One part of a lesson, for who knows nothing yet. Each phrase is shown before
 * it is asked, and asked in steps: what it means, how it is put together and,
 * only then, from memory. Phrases of earlier parts come back in the middle.
 */
export function buildPart({ part, earlier, deck, known = false, canSpeak = false, dialogues = [], drills = {}, random = Math.random }: PartOptions): Exercise[] {
  // Speaking is never asked again, so who skips the steps has to write.
  if (known) return shuffle(part, random).map((card, i) => remember(card, i, false, deck))

  const focus = isFocus(part, drills)
  const out: Exercise[] = []
  const met = [...earlier]
  for (let i = 0; i < part.length; i += metTogether) {
    const group = part.slice(i, i + metTogether)
    met.push(...group)
    out.push(...group.map((card): Exercise => ({ kind: 'meet', card })))
    const asked = shuffle(group, random).flatMap((card) => (focus ? choosing(card, drills[card.front], random) : recognize(card, met, deck, random)) ?? [])
    out.push(...apart(out, asked))
  }

  if (focus) {
    const again = shuffle(part, random).map((card, i) => (i % 2 === 0 ? inflecting(card, drills[card.front]) : undefined) ?? remember(card, i, canSpeak, deck))
    return [...out, ...apart(out, again)]
  }

  const build = assembler(met, deck, dialogues, drills, random)
  out.push(...shuffle(earlier, random).slice(0, reviewed).flatMap((card) => build(card) ?? []))
  out.push(...apart(out, shuffle(part, random).flatMap((card) => build(card) ?? [])))
  out.push(...apart(out, shuffle(part, random).map((card, i) => remember(card, i, canSpeak, deck))))
  return out
}

/** Never the same phrase twice in a row, when there is another one. */
function apart(before: Exercise[], next: Exercise[]) {
  const last = before.at(-1)
  if (!last || next.length < 2 || cardsOf(last)[0].id !== cardsOf(next[0])[0].id) return next
  return [...next.slice(1), next[0]]
}

/** Two wrong answers, from phrases already met when there are enough of them. */
function others(card: Card, met: Card[], deck: Card[], text: (card: Card) => string, random: () => number) {
  const different = (cards: Card[]) => shuffle(cards.filter((other) => compare(other.translation, card.translation) === 'wrong'), random)
  return uniqueTexts([...different(met), ...different(deck)].map(text), [text(card)]).slice(0, 2)
}

function recognize(card: Card, met: Card[], deck: Card[], random: () => number): Exercise | undefined {
  const wrong = others(card, met, deck, (c) => c.translation, random)
  if (wrong.length === 0) return undefined
  return { kind: 'ear', card, answer: card.translation, options: shuffle([card.translation, ...wrong], random) }
}

/** Putting a phrase together, in a different way each time. One word alone is chosen among others. */
function assembler(met: Card[], deck: Card[], dialogues: DialoguePair[], drills: Drills, random: () => number) {
  const kinds: Kind[] = ['reply', 'order', 'gap', 'tone', 'drag', 'slang']
  const once: Kind[] = ['reply', 'tone', 'slang']
  const used = new Set<Kind>()
  const wordsOf = (cards: Card[]) => [...new Set(cards.flatMap((c) => words(c.front).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))).filter((w) => w.length > 1))]
  const bank = wordsOf(met).length >= 5 ? wordsOf(met) : wordsOf(deck)
  let turn = 0

  return (card: Card): Exercise | undefined => {
    const drill = drills[card.front] && choosing(card, drills[card.front], random)
    if (drill) return drill
    // Two phrases that say the same are never both among the answers.
    const twins = wordsOf(sameMeaning(card, deck))
    const own = wordsOf([card])
    const wrongWords = bank.filter((word) => own.includes(word) || !twins.includes(word))
    const pool = [card, ...met.filter((other) => compare(other.translation, card.translation) === 'wrong')]
    for (let i = 0; i < kinds.length; i++) {
      const kind = kinds[(turn + i) % kinds.length]
      if (once.includes(kind) && used.has(kind)) continue
      const exercise = make(kind, card, words(card.front), pool, wrongWords, dialogues, random)
      if (!exercise) continue
      used.add(kind)
      turn = (turn + i + 1) % kinds.length
      return exercise
    }
    const wrong = others(card, met, deck, (c) => c.front, random)
    return wrong.length > 0 ? { kind: 'pick', card, answer: card.front, options: shuffle([card.front, ...wrong], random) } : undefined
  }
}

/** From memory: said out loud where the browser understands speech, written elsewhere. */
function remember(card: Card, turn: number, canSpeak: boolean, deck: Card[]): Exercise {
  // A gap has one answer only. Where another phrase says the same, the whole one is written.
  const single: Kind = sameMeaning(card, deck).length > 1 ? 'write' : 'fill'
  const kinds: Kind[] = canSpeak ? ['speak', 'write', 'speak', single] : [single, 'write']
  const parts = words(card.front)
  for (let i = 0; i < kinds.length; i++) {
    const exercise = make(kinds[(turn + i) % kinds.length], card, parts, [], [], [], Math.random)
    if (exercise) return exercise
  }
  return { kind: 'write', card }
}
