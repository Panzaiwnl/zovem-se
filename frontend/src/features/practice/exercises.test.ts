import { describe, expect, test } from 'vitest'
import hrPt from '../../../../backend/db/content/hr-pt.txt?raw'
import ptHr from '../../../../backend/db/content/pt-hr.txt?raw'
import type { Card } from '../../api/decks'
import { dialoguesOf } from '../story/story'
import type { Episode } from '../story/types'
import { drillsOf } from './drills'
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

test('extracts consecutive two-speaker dialogue pairs and filters profanity and base-spoken lines', () => {
  const episode: Episode = {
    id: 'ep1',
    number: 1,
    title: { 'pt-BR': 'Encontro' },
    situation: 'cumprimentos',
    vocabulary: {},
    steps: [
      { type: 'line', id: 'l1', speaker: 'julian', text: { hr: 'Bok! Kako si?', 'pt-BR': 'Oi! Como você está?' } },
      { type: 'line', id: 'l2', speaker: 'kat', text: { hr: 'Bok! Dobro sam, a ti?', 'pt-BR': 'Oi! Estou bem, e você?' } },
      { type: 'line', id: 'l3', speaker: 'kat', text: { hr: 'Odakle si?', 'pt-BR': 'De onde você é?' } },
      { type: 'line', id: 'l4', speaker: 'julian', spoken: 'pt-BR', text: { hr: 'Iz Brazila', 'pt-BR': 'Do Brasil' } },
      { type: 'line', id: 'l5', speaker: 'kat', profanity: true, text: { hr: 'U pičku!', 'pt-BR': 'Caramba!' } },
      { type: 'line', id: 'l6', speaker: 'julian', profanity: true, text: { hr: 'Smiri se', 'pt-BR': 'Calma' } },
    ],
  }
  const clean = dialoguesOf([episode], 'pt-hr', 'hr', 'pt-BR', false)
  expect(clean).toEqual([
    { prompt: 'Bok! Kako si?', promptTranslation: 'Oi! Como você está?', reply: 'Bok! Dobro sam, a ti?' },
  ])
  const withProfanity = dialoguesOf([episode], 'pt-hr', 'hr', 'pt-BR', true)
  expect(withProfanity.length).toBe(2)
})

test('reply exercise picks a scene response and never offers sibling phrases from the same line as wrong options', () => {
  const cards = [
    card('Bok', 'Oi'),
    card('Dobro sam', 'Estou bem'),
    card('A ti?', 'E você?'),
    card('Laku noć', 'Boa noite'),
    card('Koliko košta?', 'Quanto custa?'),
  ]
  const dialogues = [{ prompt: 'Bok! Kako si?', promptTranslation: 'Oi! Como você está?', reply: 'Bok! Dobro sam, a ti?' }]
  const round = buildPractice(cards, { size: Infinity, dialogues, random: seeded() })
  const replies = round.filter((e) => e.kind === 'reply')
  expect(replies.length).toBeGreaterThanOrEqual(1)
  for (const ex of replies) {
    expect(ex.line).toBe('Bok! Kako si?')
    expect(ex.options).toContain(ex.answer)
    expect(new Set(ex.options).size).toBe(3)
    // Neither "Bok" (in prompt and reply) nor sibling phrases in the reply can be wrong distractors.
    const wrong = ex.options.filter((o) => o !== ex.answer)
    for (const w of wrong) {
      expect(['Laku noć', 'Koliko košta?']).toContain(w)
    }
  }
})

test('tone exercise contrasts street vs neutral/formal and prioritises same-translation siblings', () => {
  const cards = [
    card('Kak si?', 'Como você está?', { register: 'rua', street_equivalent: 'Como é que tu tá?' }),
    card('Kako si?', 'Como você está?', { register: 'neutro' }),
    card('Dobar dan', 'Boa tarde', { register: 'neutro' }),
    card('Kako se zovete?', 'Como se chama?', { register: 'formal' }),
  ]
  const round = buildPractice(cards, { size: Infinity, random: seeded() })
  const tones = round.filter((e) => e.kind === 'tone')
  expect(tones.length).toBeGreaterThanOrEqual(1)
  const kak = tones.find((e) => e.card.front === 'Kak si?')
  if (kak) {
    expect(kak.register).toBe('rua')
    expect(kak.options).toContain('Kak si?')
    expect(kak.options).toContain('Kako si?')
    expect(new Set(kak.options).size).toBe(3)
  }
})

test('slang exercise asks for street_equivalent and never leaks literal translation as a wrong option', () => {
  const cards = [
    card('Di si, šta ima?', 'Cadê você, o que há?', { register: 'rua', street_equivalent: 'Coé, sumido!' }),
    card('Kak si, brate?', 'Como você está, irmão?', { register: 'rua', street_equivalent: 'Coé, mermão, tranquilo?' }),
    card('Evo, dobro', 'Olha, bem', { register: 'rua', street_equivalent: 'Tô suave' }),
  ]
  const round = buildPractice(cards, { size: Infinity, random: seeded() })
  const slangs = round.filter((e) => e.kind === 'slang')
  expect(slangs.length).toBeGreaterThanOrEqual(1)
  for (const ex of slangs) {
    expect(ex.answer).toBe(ex.card.street_equivalent)
    expect(ex.options).toContain(ex.answer)
    expect(ex.options).not.toContain(ex.card.translation)
    expect(new Set(ex.options).size).toBe(3)
  }
})

test('ear exercise generates 3 distinct meanings and skips decks with fewer than 3 cards', () => {
  const round = buildPractice(deck, { size: Infinity, random: seeded() })
  const ears = round.filter((e) => e.kind === 'ear')
  expect(ears.length).toBeGreaterThanOrEqual(1)
  for (const ex of ears) {
    expect(ex.options).toContain(ex.answer)
    expect(new Set(ex.options).size).toBe(3)
  }
  const tiny = buildPractice(deck.slice(0, 2), { size: Infinity, random: seeded() })
  expect(tiny.some((e) => e.kind === 'ear' || e.kind === 'slang' || e.kind === 'tone' || e.kind === 'reply')).toBe(false)
})

describe('hard points', () => {
  const contents: Record<string, string> = { 'pt-hr': ptHr, 'hr-pt': hrPt }
  const focusDecks: Record<string, string[]> = {
    'pt-hr': ['verbos', 'acusativo', 'dativo', 'lugar', 'genitivo', 'instrumental', 'passado', 'futuro'],
    'hr-pt': ['verbos', 'ser_estar', 'artigos', 'gostar', 'contracoes', 'pronomes', 'passado', 'futuro'],
  }
  const frontsIn = (course: string, situation?: string) =>
    contents[course]
      .split(/^# /m)
      .slice(1)
      .filter((deck) => !situation || deck.split('|')[1].trim() === situation)
      .flatMap((deck) => deck.split('\n').slice(1).filter((line) => line.trim()).map((line) => line.split('|')[0].trim()))

  for (const course of ['pt-hr', 'hr-pt']) {
    const drills = drillsOf(course)

    test(`${course}: each one asks for a word of an official card, among forms that differ`, () => {
      const fronts = frontsIn(course)
      for (const [front, drill] of Object.entries(drills)) {
        expect(fronts, front).toContain(front)
        const plain = words(front).map((w) => w.replace(/[^\p{L}\p{N}]/gu, ''))
        expect(plain.filter((w) => w === drill.answer), front).toHaveLength(1)
        expect(new Set([drill.answer, ...drill.wrong]).size, front).toBe(3)
        expect(drill.base && drill.why, front).toBeTruthy()
      }
    })

    for (const situation of focusDecks[course]) {
      test(`${course}/${situation}: tells the forms apart, then writes them or the whole phrase`, () => {
        const cards = frontsIn(course, situation).map((front) => card(front))
        const lesson = buildPractice(cards, { size: Infinity, drills, random: seeded() })
        expect(lesson).toHaveLength(cards.length * 2)
        const [first, second] = [lesson.slice(0, cards.length), lesson.slice(cards.length)]
        expect(first.every((e) => e.kind === 'form')).toBe(true)
        expect(new Set(second.flatMap(cardsOf).map((c) => c.front))).toEqual(new Set(cards.map((c) => c.front)))
        expect(second.filter((e) => e.kind === 'inflect')).toHaveLength(Math.ceil(cards.length / 2))
        expect(second.some((e) => e.kind === 'form')).toBe(false)

        const quick = buildPractice(cards, { drills, random: seeded() })
        expect(quick).toHaveLength(8)
        expect(new Set(quick.flatMap(cardsOf).map((c) => c.front)).size).toBe(8)
        expect(quick.map((e) => e.kind)).toEqual(expect.arrayContaining(['form', 'inflect']))
      })
    }
  }

  test('come back inside a deck about something else', () => {
    const round = buildPractice(deck, { size: Infinity, drills: drillsOf('pt-hr'), random: seeded() })
    const drilled = round.filter((e) => e.kind === 'form' || e.kind === 'inflect')
    expect(drilled.map((e) => cardsOf(e)[0].front).sort()).toEqual(['Ide li ovaj tramvaj u centar?', 'Jednu kartu, molim.'])
    expect(round.some((e) => e.kind === 'match')).toBe(true)
  })

  test('other courses have none', () => {
    expect(drillsOf('pt-it')).toEqual({})
  })
})
