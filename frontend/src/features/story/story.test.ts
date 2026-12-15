import { describe, expect, test } from 'vitest'
import hrPt from '../../../../backend/db/content/hr-pt.txt?raw'
import itPt from '../../../../backend/db/content/it-pt.txt?raw'
import ptHr from '../../../../backend/db/content/pt-hr.txt?raw'
import ptEn from '../../../../backend/db/content/pt-en.txt?raw'
import ptEs from '../../../../backend/db/content/pt-es.txt?raw'
import ptIt from '../../../../backend/db/content/pt-it.txt?raw'
import { julianAndKat, julianAndMaggie } from '../characters/interactions'
import { cueOf, gradeOf, isSolved, nextEpisode, positionOf, progressKey, seasonOf, seasons, stepsFor, whoSays } from './story'
import type { Choice, Localized } from './types'

/** The decks of each course with a story, as the server imports them. */
const contents: Record<string, string> = { 'pt-hr': ptHr, 'hr-pt': hrPt, 'pt-it': ptIt, 'it-pt': itPt, 'pt-es': ptEs, 'pt-en': ptEn }

function frontsOf(content: string, situation: string) {
  const deck = content.split(/^# /m).find((part) => part.split('\n')[0].split('|')[1]?.trim() === situation) ?? ''
  return deck.split('\n').slice(1).map((line) => line.split('|')[0].trim())
}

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

test('only a right first try is worth a good grade', () => {
  expect(gradeOf(choice, 1)).toBe(3)
  expect(gradeOf(choice, 0)).toBe(1)
  expect(isSolved(choice, [0])).toBe(false)
  expect(isSolved(choice, [0, 1])).toBe(true)
})

test('the characters follow each moment of the story', () => {
  const says = (speaker: 'julian' | 'kat') =>
    cueOf(julianAndKat, { type: 'line', id: 'l', speaker, text: {} }, [], false, 'Bok! Kako si?')
  expect(says('julian')).toMatchObject({ state: 'julian_talking', rest: 'kat_listening' })
  expect(says('kat')).toMatchObject({ state: 'conversation', rest: 'idle' })
  expect(cueOf(julianAndKat, { type: 'narration', id: 'n', text: {} }, [], true)).toMatchObject({ state: 'greeting', rest: 'idle' })
  expect(cueOf(julianAndKat, { type: 'narration', id: 'n', text: {} }, [], false).state).toBe('idle')
  expect(cueOf(julianAndKat, { type: 'narration', id: 'n', text: {}, interaction: 'zagreb_conversation' }, [], false).state).toBe('zagreb_conversation')
  expect(cueOf(julianAndKat, { type: 'note', id: 'n', text: {} }, [], false).state).toBe('explaining')
  expect(cueOf(julianAndKat, choice, [], false).state).toBe('thinking')
  expect(cueOf(julianAndKat, choice, [0], false)).toMatchObject({ state: 'encouragement', rest: 'thinking' })
  expect(cueOf(julianAndKat, choice, [0, 1], false)).toMatchObject({ state: 'high_five', rest: 'idle' })
  expect(cueOf(julianAndKat, undefined, [], false).state).toBe('high_five')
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
