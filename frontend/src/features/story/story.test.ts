import { describe, expect, test } from 'vitest'
import hrPt from '../../../../backend/db/content/hr-pt.txt?raw'
import ptHr from '../../../../backend/db/content/pt-hr.txt?raw'
import { cueOf, gradeOf, isSolved, named, positionOf, seasons } from './story'
import type { Choice, Localized } from './types'

/** The decks of each course with a story, as the server imports them. */
const contents: Record<string, string> = { 'pt-hr': ptHr, 'hr-pt': hrPt }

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

          const fronts = frontsOf(contents[course], episode.situation)
          expect(fronts).toEqual(expect.arrayContaining(episode.vocabulary[course]))
          for (const step of episode.steps) {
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
  const says = (speaker: 'julian' | 'kat') => cueOf({ type: 'line', id: 'l', speaker, text: {} }, [], false, 'Bok! Kako si?')
  expect(says('julian')).toMatchObject({ state: 'julian_talking', rest: 'kat_listening' })
  expect(says('kat')).toMatchObject({ state: 'conversation', rest: 'idle' })
  expect(cueOf({ type: 'narration', id: 'n', text: {} }, [], true)).toMatchObject({ state: 'greeting', rest: 'idle' })
  expect(cueOf({ type: 'narration', id: 'n', text: {} }, [], false).state).toBe('idle')
  expect(cueOf({ type: 'narration', id: 'n', text: {}, interaction: 'zagreb_conversation' }, [], false).state).toBe('zagreb_conversation')
  expect(cueOf({ type: 'note', id: 'n', text: {} }, [], false).state).toBe('explaining')
  expect(cueOf(choice, [], false).state).toBe('thinking')
  expect(cueOf(choice, [0], false)).toMatchObject({ state: 'encouragement', rest: 'thinking' })
  expect(cueOf(choice, [0, 1], false)).toMatchObject({ state: 'high_five', rest: 'idle' })
  expect(cueOf(undefined, [], false).state).toBe('high_five')
})

test('a step that no longer exists starts the episode over', () => {
  const [episode] = seasons[0].episodes
  expect(positionOf(episode, episode.steps[2].id)).toBe(2)
  expect(positionOf(episode, 'removed')).toBe(0)
  expect(positionOf(episode, undefined)).toBe(0)
})

test('Kat goes by another name everywhere in the story', () => {
  const [, rio] = seasons
  const text = JSON.stringify(named(rio, 'Iva'))
  expect(text).not.toMatch(/\{kat\}|Kat/)
  expect(text).toContain('Eu me chamo Iva.')
  expect(JSON.stringify(rio)).toContain('{kat}')
})
