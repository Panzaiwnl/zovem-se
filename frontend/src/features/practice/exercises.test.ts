import { expect, test } from 'vitest'
import type { Card } from '../../api/decks'
import { buildPractice, cardsOf, check, compare, fits, joined, likeness, practicable, saidRight, separator, words } from './exercises'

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

// Always the same order, so that the tests do not depend on luck.
const seeded = () => {
  let seed = 7
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

const deck = [
  card('Koliko košta karta?'),
  card('Jednu kartu, molim.'),
  card('Gdje je autobusna stanica?'),
  card('Izgubio sam se.'),
  card('Stanite ovdje, molim.'),
  card('Hvala'),
  card('Ide li ovaj tramvaj u centar?'),
  card('Možete mi pozvati taksi?'),
]

test('a written answer counts with other punctuation and case, and accents only slip', () => {
  expect(compare('koliko kosta karta', 'Koliko košta karta?')).toBe('accents')
  expect(compare('KOLIKO KOŠTA KARTA', 'Koliko košta karta?')).toBe('right')
  expect(compare('  Jednu   kartu molim ', 'Jednu kartu, molim.')).toBe('right')
  expect(compare('Jednu karta', 'Jednu kartu, molim.')).toBe('wrong')
})

test('what the recognizer heard counts when it is close', () => {
  expect(likeness('jednu kartu molim', 'Jednu kartu, molim.')).toBe(1)
  expect(saidRight('jedna kartu molim', 'Jednu kartu, molim.')).toBe(true)
  expect(saidRight('hvala', 'Jednu kartu, molim.')).toBe(false)
  expect(saidRight('', 'Hvala')).toBe(false)
})

test('a round mixes the kinds and never asks the same card twice', () => {
  const round = buildPractice(deck, { random: seeded(), canSpeak: true })
  const kinds = new Set(round.map((e) => e.kind))
  expect(kinds.size).toBeGreaterThanOrEqual(6)
  for (const kind of ['match', 'write', 'drag', 'order']) expect(kinds).toContain(kind)
  const asked = round.filter((e) => e.kind !== 'match').flatMap(cardsOf).map((c) => c.id)
  expect(new Set(asked).size).toBe(asked.length)
  expect(round.length).toBeLessThanOrEqual(8)
})

test('without speech recognition, nobody is asked to speak', () => {
  const round = buildPractice(deck, { random: seeded(), canSpeak: false })
  expect(round.some((e) => e.kind === 'speak')).toBe(false)
})

test('each kind of question is well made', () => {
  for (let i = 0; i < 20; i++) {
    for (const exercise of buildPractice(deck, { random: seeded() })) {
      if (exercise.kind === 'order') {
        expect([...exercise.words].sort()).toEqual(exercise.card.front.split(' ').sort())
        expect(exercise.words.join(' ')).not.toBe(exercise.card.front)
      }
      if (exercise.kind === 'gap') {
        expect(exercise.options).toContain(exercise.answer)
        expect(new Set(exercise.options).size).toBe(3)
        expect(`${exercise.before} ${exercise.answer}${exercise.after.startsWith('?') || exercise.after.startsWith(',') || exercise.after.startsWith('.') ? '' : ' '}${exercise.after}`.replace(/ +/g, ' ').trim()).toBe(
          exercise.card.front,
        )
      }
      if (exercise.kind === 'drag') {
        // The words of the gaps are in the bank, with two that do not fit, and put back they make the phrase.
        expect(exercise.slots.length).toBeGreaterThanOrEqual(1)
        expect(exercise.bank.length).toBe(exercise.slots.length + 2)
        for (const slot of exercise.slots) expect(exercise.bank).toContain(slot.answer)
        const back = exercise.words.map((word, i) => {
          const slot = exercise.slots.find((s) => s.at === i)
          return slot ? slot.lead + slot.answer + slot.trail : word
        })
        expect(back.join(separator(back))).toBe(exercise.card.front)
      }
      if (exercise.kind === 'fill') {
        expect(`${exercise.before} ${exercise.answer}${/^[?,.]/.test(exercise.after) ? '' : ' '}${exercise.after}`.replace(/ +/g, ' ').trim()).toBe(exercise.card.front)
        expect(exercise.answer.length).toBeGreaterThanOrEqual(2)
      }
      if (exercise.kind === 'match') {
        expect([...exercise.translations].sort()).toEqual(exercise.cards.map((c) => c.translation).sort())
      }
    }
  }
})

test('a lesson asks about every card', () => {
  const lesson = buildPractice(deck, { size: Infinity, random: seeded() })
  const asked = new Set(lesson.flatMap(cardsOf).map((c) => c.id))
  expect(asked).toEqual(new Set(practicable(deck).map((c) => c.id)))
})

test('a word in a gap counts with other case, but not with other accents', () => {
  expect(fits('Košta', 'košta')).toBe(true)
  expect(fits('kosta', 'košta')).toBe(false)
})

test('the letters of the alphabet are not practised', () => {
  const letter = card('R inicial', 'Soa como h. Ex.: Rio', { speak_text: 'Rio' })
  expect(buildPractice([letter]).length).toBe(0)
})

test('a deck with few cards still gets a round, without matching', () => {
  const round = buildPractice(deck.slice(0, 3), { random: seeded() })
  expect(round.length).toBe(3)
  expect(round.some((e) => e.kind === 'match')).toBe(false)
})

test('splits Japanese into words, though it has no spaces, and puts it back together', () => {
  const parts = words('お水ください')
  expect(parts.length).toBeGreaterThan(1)
  expect(joined(parts)).toBe('お水ください')
  expect(words('Nice to meet you')).toEqual(['Nice', 'to', 'meet', 'you'])
})

test('takes Japanese written the way it sounds', () => {
  const genki = card('元気？', 'Tudo bem?', { pronunciation: 'guenki?' })
  expect(check('元気', genki)).toBe('right')
  expect(check('guenki', genki)).toBe('right')
  expect(check('genki da yo', genki)).toBe('wrong')
  // Other languages still have to be written as they are.
  expect(check('dobar dan', card('Dobar dan', 'Bom dia', { pronunciation: 'dobar dan' }))).toBe('right')
  expect(check('dóbar dán', card('Dobar dan', 'Bom dia', { pronunciation: 'dóbar dán' }))).toBe('accents')
})
