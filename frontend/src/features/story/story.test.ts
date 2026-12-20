import { describe, expect, test } from 'vitest'
import hrPt from '../../../../backend/db/content/hr-pt.txt?raw'
import itPt from '../../../../backend/db/content/it-pt.txt?raw'
import ptHr from '../../../../backend/db/content/pt-hr.txt?raw'
import ptEn from '../../../../backend/db/content/pt-en.txt?raw'
import ptEs from '../../../../backend/db/content/pt-es.txt?raw'
import jaPt from '../../../../backend/db/content/ja-pt.txt?raw'
import hrJa from '../../../../backend/db/content/hr-ja.txt?raw'
import frPt from '../../../../backend/db/content/fr-pt.txt?raw'
import ptFr from '../../../../backend/db/content/pt-fr.txt?raw'
import ptJa from '../../../../backend/db/content/pt-ja.txt?raw'
import ptIt from '../../../../backend/db/content/pt-it.txt?raw'
import { julianAndKat, julianAndMaggie } from '../characters/interactions'
import { letterDecks } from '../study/sound'
import { episodeToWatch, inLanguage, isLocked, isSolved, nextEpisode, posesOf, positionOf, progressKey, says, sceneOf, seasonOf, seasons, stepsFor, storyFirst, whoSays } from './story'
import type { Choice, Localized } from './types'

/** The decks of each course with a story, as the server imports them. */
const contents: Record<string, string> = { 'pt-hr': ptHr, 'hr-pt': hrPt, 'pt-it': ptIt, 'it-pt': itPt, 'pt-es': ptEs, 'pt-en': ptEn, 'pt-ja': ptJa, 'hr-ja': hrJa, 'ja-pt': jaPt, 'pt-fr': ptFr, 'fr-pt': frPt }

function cardsOf(content: string, situation: string) {
  const deck = content.split(/^# /m).find((part) => part.split('\n')[0].split('|')[1]?.trim() === situation) ?? ''
  return deck
    .split('\n')
    .slice(1)
    .filter((line) => line.trim())
    .map((line) => {
      const columns = line.split('|').map((c) => c.trim())
      return { front: columns[0], tags: columns[4] ?? '', speak: columns[6] || columns[0] }
    })
}

const frontsOf = (content: string, situation: string) => cardsOf(content, situation).map((card) => card.front)

const situationsOf = (content: string) => [...content.matchAll(/^#[^|]*\|([^|]*)\|/gm)].map((m) => m[1].trim())

/** Courses whose every deck already has its episode. The others still get theirs. */
const complete = ['pt-hr', 'pt-es', 'pt-en', 'pt-ja', 'hr-ja', 'ja-pt', 'pt-fr', 'fr-pt']

/** In these, the deck of letters has no episode. */
const lettersAlone = ['pt-fr', 'fr-pt']

describe('every episode', () => {
  for (const season of seasons) {
    for (const course of season.courses) {
      const [, base, target] = contents[course].split('\n')[0].split('|').map((part) => part.trim())
      for (const episode of season.episodes) {
        test(`${episode.id} is complete in ${course}`, () => {
          const says = (text: Localized | undefined, language: string) => expect(text?.[language as keyof Localized]).toBeTruthy()
          says(season.title, base)
          says(episode.title, base)
          expect(new Set(episode.steps.map((s) => s.id)).size).toBe(episode.steps.length)
          const steps = stepsFor(episode, course)
          // Every course has at least one question in each episode.
          expect(steps.some((s) => s.type === 'choice')).toBe(true)

          const fronts = frontsOf(contents[course], episode.situation)
          expect(fronts).toEqual(expect.arrayContaining(episode.vocabulary[course]))
          for (const step of steps) {
            says(step.text, base)
            if (step.type === 'line' || step.type === 'choice') says(step.text, target)
            if (step.type !== 'choice') continue
            says(step.prompt, base)
            expect(step.options.filter((o) => o.right)).toHaveLength(1)
            for (const option of step.options) {
              says(option.text, base)
              says(option.text, target)
              if (!option.right) says(option.why, base)
            }
            expect(fronts).toEqual(expect.arrayContaining(step.cards[course]))
          }
        })
      }
    }
  }
})

describe('Rio', () => {
  const season = seasonOf('hr-pt')!

  test('follows the order of the path, though some decks have no episode yet', () => {
    const order = situationsOf(hrPt).filter((situation) => season.episodes.some((e) => e.situation === situation))
    expect(season.episodes.map((e) => e.situation)).toEqual(order)
    expect(season.episodes.map((e) => e.number)).toEqual(order.map((_, i) => i + 1))
  })

  test('says every card of the decks about a hard point, before asking about it', () => {
    for (const episode of season.episodes.filter((e) => !/^rio-\d/.test(e.id))) {
      const textsOf = (step: (typeof episode.steps)[number]) => [
        inLanguage(step.text, 'pt-BR'),
        ...(step.type === 'choice' ? step.options.filter((o) => o.right).map((o) => inLanguage(o.text, 'pt-BR')) : []),
      ]
      for (const front of frontsOf(hrPt, episode.situation)) {
        expect(episode.steps.flatMap(textsOf).some((text) => says(text, front)), `${episode.id}: ${front}`).toBe(true)
      }
      episode.steps.forEach((step, i) => {
        if (step.type !== 'choice') return
        for (const front of step.cards['hr-pt']) {
          expect(episode.steps.slice(0, i + 1).flatMap(textsOf).some((text) => says(text, front)), `${step.id}: ${front}`).toBe(true)
        }
      })
    }
  })
})

describe('a story for every deck', () => {
  for (const course of complete) {
    const season = seasonOf(course)!
    const situations = situationsOf(contents[course]).filter((situation) => !(lettersAlone.includes(course) && letterDecks.includes(situation)))

    test(`${course} has one episode for each deck, in the order of the path`, () => {
      expect(season.episodes.map((e) => e.situation)).toEqual(situations)
      expect(season.episodes.map((e) => e.number)).toEqual(situations.map((_, i) => i + 1))
    })

    for (const episode of season.episodes) {
      test(`${episode.id} uses the cards of its deck in ${course}`, () => {
        const target = contents[course].split('\n')[0].split('|')[2].trim()
        const said = stepsFor(episode, course, true).flatMap((step) => [
          inLanguage(step.text, target),
          ...(step.type === 'choice' ? step.options.filter((o) => o.right).map((o) => inLanguage(o.text, target)) : []),
        ])
        const deck = cardsOf(contents[course], episode.situation)
        // Letters are heard in their example words.
        const heard = (front: string) => {
          const card = deck.find((c) => c.front === front)
          return letterDecks.includes(episode.situation) && card ? card.speak : front
        }
        const used = deck.filter((card) => said.some((text) => says(text, heard(card.front))))
        expect(used.length).toBeGreaterThanOrEqual(Math.min(10, deck.length))
        // Whatever a question practises was said in the story by then.
        const steps = stepsFor(episode, course, true)
        for (const step of steps) {
          if (step.type !== 'choice') continue
          for (const front of step.cards[course] ?? []) {
            const before = steps.slice(0, steps.indexOf(step) + 1)
            const texts = before.flatMap((s) => [inLanguage(s.text, target), ...(s.type === 'choice' ? s.options.map((o) => inLanguage(o.text, target)) : [])])
            expect(texts.some((text) => says(text, heard(front))), `${step.id}: ${front}`).toBe(true)
          }
        }
        // Swearing of level 2 or 3 only shows to who asked for it.
        const strong = deck.filter((card) => /\b[23]\b/.test(card.tags))
        for (const step of stepsFor(episode, course)) {
          const texts = [inLanguage(step.text, target), ...(step.type === 'choice' ? step.options.map((o) => inLanguage(o.text, target)) : [])]
          for (const card of strong) expect(texts.some((text) => says(text, card.front)), `${step.id}: ${card.front}`).toBe(false)
        }
      })
    }
  }
})

test('the story comes before the cards until it is seen or skipped, and only when it is open', () => {
  const season = seasonOf('pt-hr')!
  const [first, second] = season.episodes
  expect(storyFirst(season, 'pt-hr', first.situation, {})).toBe(first)
  expect(storyFirst(season, 'pt-hr', first.situation, { [first.id]: { skipped: true } })).toBeUndefined()
  expect(storyFirst(season, 'pt-hr', first.situation, { [first.id]: { finished: true } })).toBeUndefined()
  expect(storyFirst(season, 'pt-hr', second.situation, {})).toBeUndefined()
  expect(storyFirst(season, 'pt-hr', second.situation, { [first.id]: { finished: true } })).toBe(second)
  expect(storyFirst(season, 'pt-hr', 'nothing', {})).toBeUndefined()
})

test('an episode already begun stays open when new ones come before it', () => {
  const season = seasonOf('pt-hr')!
  const later = season.episodes.find((e) => e.id === 'croatia-02')!
  expect(isLocked(season, 'pt-hr', later, {})).toBe(true)
  expect(isLocked(season, 'pt-hr', later, { 'croatia-02': { step: 'tram' } })).toBe(false)
  expect(isLocked(season, 'pt-hr', later, { 'croatia-02': { finished: true } })).toBe(false)
})

test('episodes open in order: each one only after the one before is over', () => {
  const season = seasonOf('pt-hr')!
  const [first, second, third] = season.episodes
  const done = (...episodes: typeof season.episodes) =>
    Object.fromEntries(episodes.map((e) => [progressKey(season, 'pt-hr', e), { finished: true }]))
  expect(isLocked(season, 'pt-hr', first, {})).toBe(false)
  expect(isLocked(season, 'pt-hr', second, {})).toBe(true)
  expect(isLocked(season, 'pt-hr', third, done(first))).toBe(true)
  expect(isLocked(season, 'pt-hr', third, done(first, second))).toBe(false)
  // Skipping the story before the cards does not open the next one.
  expect(isLocked(season, 'pt-hr', second, { [progressKey(season, 'pt-hr', first)]: { skipped: true } })).toBe(true)
  expect(storyFirst(season, 'pt-hr', second.situation, {})).toBeUndefined()
})

test('an episode opens once the path reaches its deck, whatever episodes were missed', () => {
  const season = seasonOf('pt-hr')!
  const decks = season.episodes.map((e, i) => ({
    id: e.situation,
    name: e.situation,
    official: true,
    situation: e.situation,
    card_count: 10,
    seen_count: 0,
    due_count: 0,
    lesson_done: i < 5,
  }))
  const locked = season.episodes.map((e) => isLocked(season, 'pt-hr', e, {}, decks))
  expect(locked.slice(0, 6)).toEqual([false, false, false, false, false, false])
  expect(locked.slice(6).every(Boolean)).toBe(true)
  expect(storyFirst(season, 'pt-hr', season.episodes[5].situation, {}, decks)).toBe(season.episodes[5])
  expect(episodeToWatch(season, 'pt-hr', {}, decks)).toBe(season.episodes[5])
})

test('a card leads to where the story says it', () => {
  const found = sceneOf(seasonOf('pt-hr'), 'pt-hr', 'cumprimentos', 'Drago mi je', 'hr')
  expect(found?.episode.id).toBe('croatia-01')
  expect(says(inLanguage(found!.step.text, 'hr'), 'Drago mi je')).toBe(true)
  expect(sceneOf(seasonOf('pt-hr'), 'pt-hr', 'cumprimentos', 'Nothing like it', 'hr')).toBeUndefined()
})

test('a phrase is found whole, whatever the punctuation', () => {
  expect(says('Bok! Kako si?', 'Kako si?')).toBe(true)
  expect(says('Jednu kartu, molim!', 'Jednu kartu, molim.')).toBe(true)
  expect(says('Dobro sam', 'Dobro')).toBe(true)
  expect(says('Dobrodošli', 'Dobro')).toBe(false)
})

const choice: Choice = {
  type: 'choice',
  id: 'q',
  speaker: 'kat',
  text: {},
  prompt: {},
  answerIn: 'base',
  options: [{ text: {} }, { text: {}, right: true }],
  cards: {},
}

test('a question is solved once the right option is picked', () => {
  expect(isSolved(choice, [0])).toBe(false)
  expect(isSolved(choice, [0, 1])).toBe(true)
})

test('one talks and the other listens, and both react to the answer', () => {
  const choice = { type: 'choice', id: 'c', speaker: 'kat', text: {}, prompt: {}, answerIn: 'base', options: [{ text: {} }, { text: {}, right: true }], cards: {} } as Choice
  const now = (...args: [Parameters<typeof posesOf>[1], number[]?]) => Object.fromEntries(posesOf(julianAndKat, args[0], args[1] ?? [], 'cumprimentos'))
  expect(now({ type: 'line', id: 'l', speaker: 'kat', text: {} })).toEqual({ julian: 'ouvindo', kat: 'falar' })
  expect(now({ type: 'line', id: 'l', speaker: 'julian', text: {}, interaction: 'coffee' })).toEqual({ julian: 'beber', kat: 'ouvindo' })
  expect(now(choice)).toEqual({ julian: 'duvida', kat: 'falar' })
  expect(now(choice, [0])).toEqual({ julian: 'duvida', kat: 'incentivo' })
  expect(now(choice, [0, 1])).toEqual({ julian: 'acerto', kat: 'acerto' })
  expect(now(undefined)).toEqual({ julian: 'comemoracao', kat: 'comemoracao' })
})

test('each phrase of a question has the voice of who says it', () => {
  const asked: Choice = { ...choice, speaker: 'julian', text: { hr: 'Kako se zoveš?' } }
  expect(whoSays(julianAndKat, asked, 'Kako se zoveš?', 'hr')).toBe('julian')
  expect(whoSays(julianAndKat, asked, 'Hvala', 'hr')).toBe('kat')
  expect(whoSays(julianAndMaggie, { ...asked, text: { it: 'Grazie!' } }, 'Prego!', 'it')).toBe('maggie')
})

test('a step that no longer exists starts the episode over', () => {
  const [episode] = seasons[0].episodes
  expect(positionOf(episode.steps, episode.steps[2].id)).toBe(2)
  expect(positionOf(episode.steps, 'removed')).toBe(0)
  expect(positionOf(episode.steps, undefined)).toBe(0)
})

describe('Turin', () => {
  const season = seasonOf('pt-it')!
  const narrator = (course: string, episode = season.episodes[0]) => {
    const [first] = stepsFor(episode, course)
    return first.type === 'narration' ? first.narrator?.[course] : undefined
  }

  test('is the same season for both directions, with ten episodes in order', () => {
    expect(seasonOf('it-pt')).toBe(season)
    expect(season.episodes.map((e) => e.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(season.episodes.map((e) => e.id)).toEqual(Array.from({ length: 10 }, (_, i) => `torino-${String(i + 1).padStart(2, '0')}`))
    expect(nextEpisode(season, season.episodes[0])).toBe(season.episodes[1])
    expect(nextEpisode(season, season.episodes[9])).toBeUndefined()
  })

  test('Julian tells it in Portuguese to who learns Italian, Maggie in Italian to who learns Portuguese', () => {
    for (const episode of season.episodes) {
      expect(narrator('pt-it', episode)).toBe('julian')
      expect(narrator('it-pt', episode)).toBe('maggie')
    }
    const [first] = season.episodes[0].steps
    expect(first.text['pt-BR']).toMatch(/^Cheguei a Turim/)
    expect(first.text.it).toMatch(/^Stavo andando alle prove/)
  })

  test('each direction answers its own questions, in the language it learns', () => {
    const [episode] = season.episodes
    const question = (course: string) => stepsFor(episode, course).find((s) => s.type === 'choice') as Choice
    expect(question('pt-it').id).toBe('torino-01-pt-BR_to_it-q1')
    expect(question('pt-it').options.findIndex((o) => o.right)).toBe(1)
    expect(question('pt-it').options[1].text.it).toBe('Ciao! Ti serve una mano?')
    expect(question('pt-it').cards).toEqual({ 'pt-it': ['Ciao! Ti serve una mano?'] })
    expect(question('it-pt').id).toBe('torino-01-it_to_pt-BR-q1')
    expect(question('it-pt').options.findIndex((o) => o.right)).toBe(2)
    expect(question('it-pt').cards).toEqual({ 'it-pt': ['Sou a Maggie. Prazer!'] })
    for (const q of [question('pt-it'), question('it-pt')]) expect(q.textIn).toBe('base')
  })

  test('keeps where each direction stopped apart, and older seasons where they were', () => {
    const [episode] = season.episodes
    expect(progressKey(season, 'pt-it', episode)).not.toBe(progressKey(season, 'it-pt', episode))
    const croatia = seasonOf('pt-hr')!
    expect(progressKey(croatia, 'pt-hr', croatia.episodes[0])).toBe(croatia.episodes[0].id)
  })

  test('only shows drawings of Julian and Maggie', () => {
    for (const episode of season.episodes) {
      for (const step of episode.steps) {
        if (step.interaction) expect(julianAndMaggie.clips[step.interaction]).toBeDefined()
      }
    }
  })
})

describe('Marseille', () => {
  const season = seasonOf('pt-fr')!

  test('Julian tells it to who learns French, Rémy to who learns Portuguese', () => {
    expect(seasonOf('fr-pt')).toBe(season)
    for (const episode of season.episodes) {
      for (const step of episode.steps) if (step.type === 'narration') expect(step.narrator).toEqual({ 'pt-fr': 'julian', 'fr-pt': 'remy' })
      // Each course has questions of its own.
      for (const course of season.courses) {
        const questions = stepsFor(episode, course).filter((s) => s.type === 'choice')
        expect(questions.length).toBeGreaterThan(0)
        for (const q of questions) expect(q.courses).toEqual([course])
      }
    }
  })

  test('French marks never go alone to the next line', () => {
    const texts = (value: unknown): string[] => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : [])
    for (const text of [...texts(season), ptFr.split('\n').slice(1).map((l) => l.split(' | ')[0]).join('\n'), frPt]) expect(text).not.toMatch(/\S [?!;»]|« /)
  })
})

test('finds a Japanese phrase inside a line, though Japanese has no spaces', () => {
  expect(says('すみません、駅はどこですか？', '駅')).toBe(true)
  expect(says('ちょっと待って！もう電車の時間！', 'ちょっと待って')).toBe(true)
  expect(says('おはよう！', 'おはようございます')).toBe(false)
})
