import { describe, expect, test } from 'vitest'
import type { Card } from '../../api/decks'
import { dialoguesOf, inLanguage, seasonOf, stepsFor } from '../story/story'
import { drillsOf } from './drills'
import { cardsOf, compare, type Exercise, practicable } from './exercises'
import { buildPart, currentPart, lessonOrder, partsOf, sameMeaning } from './lesson'

const files = import.meta.glob<string>('../../../../backend/db/content/*-*.txt', { query: '?raw', import: 'default', eager: true })
const courses = Object.entries(files).map(([path, text]) => [path.split('/').at(-1)!.replace('.txt', ''), text] as const)

const card = (front: string, translation = `tr ${front}`, extra: Partial<Card> = {}): Card => ({
  id: front,
  deck_id: 'd',
  front,
  pronunciation: '',
  translation,
  street_equivalent: null,
  cultural_note: null,
  register: 'neutro',
  region: 'padrao',
  profanity_level: 0,
  native_reviewed: false,
  speak_text: null,
  ...extra,
})

const seeded = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

function decksOf(content: string) {
  return content
    .split(/^# /m)
    .slice(1)
    .map((block) => {
      const [head, ...lines] = block.split(/\r?\n/)
      const cards = lines.filter((l) => l.trim()).map((line) => {
        const [front, pronunciation, translation, street, tags, note, speak] = line.split('|').map((c) => c.trim())
        return card(front, translation, {
          pronunciation,
          street_equivalent: street || null,
          cultural_note: note || null,
          speak_text: speak || null,
          register: (tags?.split(/\s+/)[0] ?? 'neutro') as Card['register'],
        })
      })
      return { situation: head.split('|')[1].trim(), cards }
    })
}

const remembering = ['speak', 'write', 'fill', 'inflect']
const recognizing = ['ear', 'form']

/** Checks one part: nothing is asked before it is shown, and every phrase goes through the steps. */
function checkPart(exercises: Exercise[], part: Card[], earlier: Card[], focus: boolean) {
  const shown = new Set(earlier.map((c) => c.id))
  for (const exercise of exercises) {
    const [about] = cardsOf(exercise)
    if (exercise.kind === 'meet') shown.add(about.id)
    expect(shown, `${exercise.kind} of ${about.front}`).toContain(about.id)
    if ('options' in exercise) {
      expect(exercise.options).toContain(exercise.answer)
      expect(new Set(exercise.options).size).toBe(exercise.options.length)
      expect(exercise.options.length).toBeGreaterThan(1)
    }
  }
  for (const c of part) {
    const kinds = exercises.filter((e) => cardsOf(e)[0].id === c.id).map((e) => e.kind)
    expect(kinds[0]).toBe('meet')
    expect(recognizing).toContain(kinds[1])
    expect(remembering).toContain(kinds.at(-1))
    expect(kinds.filter((k) => remembering.includes(k))).toHaveLength(1)
    // Meet, recognize, put together and remember. A hard point has no third step.
    expect(kinds).toHaveLength(focus ? 3 : 4)
  }
}

describe('every official deck', () => {
  expect(courses).toHaveLength(13)
  for (const [code, content] of courses) {
    test(`${code} is taught in small parts, each phrase shown before it is asked`, () => {
      const [, base, target] = content.split(/\r?\n/)[0].slice(1).split('|').map((c) => c.trim())
      const drills = drillsOf(code)
      for (const { situation, cards } of decksOf(content)) {
        const episode = seasonOf(code)?.episodes.find((e) => e.situation === situation)
        const said = episode ? stepsFor(episode, code).flatMap((s) => (s.type === 'line' || s.type === 'choice' ? inLanguage(s.text, target) : [])) : []
        const ordered = lessonOrder(cards, episode?.vocabulary[code] ?? [], said)
        const parts = partsOf(ordered, drills)
        expect(parts.flat().map((c) => c.id).sort()).toEqual(practicable(cards).map((c) => c.id).sort())
        const focus = practicable(cards).every((c) => drills[c.front])
        const dialogues = episode ? dialoguesOf([episode], code, target, base) : []
        parts.forEach((part, i) => {
          if (!focus) expect(part.length).toBeLessThanOrEqual(6)
          const earlier = parts.slice(0, i).flat()
          for (const canSpeak of [true, false]) {
            checkPart(buildPart({ part, earlier, deck: practicable(cards), canSpeak, dialogues, drills, random: seeded(i + 3) }), part, earlier, focus)
          }
        })
      }
    })
  }
})

const many = (n: number) => Array.from({ length: n }, (_, i) => card(`riječ${i} broj${i} tri${i}`))

test('parts have about the same size', () => {
  const sizes = (n: number) => partsOf(many(n)).map((p) => p.length)
  expect(sizes(33)).toHaveLength(6)
  expect(Math.min(...sizes(33))).toBe(5)
  expect(sizes(21)).toHaveLength(4)
  expect(sizes(12)).toEqual([6, 6])
  expect(sizes(1)).toEqual([1])
  expect(sizes(0)).toEqual([])
})

test('what the story teaches comes first', () => {
  const cards = [card('Ej'), card('Da'), card('Bok'), card('Hvala')]
  expect(lessonOrder(cards, ['Hvala', 'not here'], ['Bok, Kat!']).map((c) => c.front)).toEqual(['Hvala', 'Bok', 'Ej', 'Da'])
})

test('goes on from the first part with something new, even when the deck grew', () => {
  const cards = many(12)
  const parts = partsOf(cards)
  expect(currentPart(parts, [])).toBe(0)
  expect(currentPart(parts, parts[0].map((c) => c.id))).toBe(1)
  // All learned, but the server never knew.
  expect(currentPart(parts, cards.map((c) => c.id))).toBe(1)
  const grown = partsOf([...cards, card('novo')])
  expect(grown[currentPart(grown, cards.map((c) => c.id))].map((c) => c.front)).toContain('novo')
})

test('a later part brings back up to three phrases, and never the same one twice in a row', () => {
  const [first, second] = partsOf(many(12))
  for (let seed = 1; seed < 40; seed++) {
    const asked = buildPart({ part: second, earlier: first, deck: many(12), canSpeak: true, random: seeded(seed) })
    const old = asked.filter((e) => first.some((c) => c.id === cardsOf(e)[0].id))
    expect(old).toHaveLength(3)
    const ids = asked.map((e) => cardsOf(e)[0].id)
    ids.forEach((id, i) => expect(id).not.toBe(ids[i + 1]))
  }
})

test('who knows the phrases only has to write them', () => {
  const [part] = partsOf(many(6))
  const asked = buildPart({ part, earlier: [], deck: part, known: true, canSpeak: true, random: seeded() })
  expect(asked).toHaveLength(6)
  for (const exercise of asked) expect(['write', 'fill']).toContain(exercise.kind)
})

test('phrases that say the same are never wrong answers for each other, and both count', () => {
  const cards = [card('Kako si?', 'Como você está?'), card('Kak si?', 'Como você está?'), card('Hvala', 'Obrigado'), card('Bok', 'Oi'), card('Laku', 'Leve'), card('Dobro', 'Bem')]
  for (let seed = 1; seed < 40; seed++) {
    for (const exercise of buildPart({ part: cards, earlier: [], deck: cards, random: seeded(seed) })) {
      // "Kak" would fit the gap of "Kako si?" just as well.
      expect(exercise.kind).not.toBe('fill')
      if (exercise.kind === 'gap' && exercise.card.front === 'Kako si?') expect(exercise.options).not.toContain('Kak')
      if (exercise.kind !== 'ear' && exercise.kind !== 'pick' && exercise.kind !== 'tone') continue
      const twin = cards.find((c) => c.id !== exercise.card.id && compare(c.translation, exercise.card.translation) !== 'wrong')
      if (twin) expect(exercise.options).not.toContain(twin.front)
      expect(exercise.options.filter((o) => o === 'Como você está?').length).toBeLessThanOrEqual(1)
    }
  }
  expect(sameMeaning(cards[0], cards).map((c) => c.front)).toEqual(['Kako si?', 'Kak si?'])
  expect(sameMeaning(cards[2], cards)).toHaveLength(1)
})

test('a deck with one phrase shows it and asks to write it', () => {
  const part = [card('Hvala')]
  expect(buildPart({ part, earlier: [], deck: part }).map((e) => e.kind)).toEqual(['meet', 'write'])
})
