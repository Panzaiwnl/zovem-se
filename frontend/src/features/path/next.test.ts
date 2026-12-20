import { expect, test } from 'vitest'
import type { Deck } from '../../api/decks'
import { progressKey, seasonOf } from '../story/story'
import { nextStep } from './next'

const season = seasonOf('pt-hr')!
const [first, second] = season.episodes
const deck = (situation: string, seen: number): Deck => ({
  id: situation,
  name: situation,
  official: true,
  situation,
  card_count: 10,
  seen_count: seen,
  due_count: 0,
  lesson_done: false,
})
const decks = season.episodes.map((e, i) => deck(e.situation, i < 3 ? 10 : 0))
const finished = (...episodes: typeof season.episodes) =>
  Object.fromEntries(episodes.map((e) => [progressKey(season, 'pt-hr', e), { finished: true }]))

test('lessons come before reviews, which come before the episodes left behind', () => {
  expect(nextStep(decks, season, 'pt-hr', {}, 3)).toEqual({ kind: 'episode', episode: season.episodes[3] })
  const over = decks.map((d) => ({ ...d, lesson_done: true }))
  expect(nextStep(over, season, 'pt-hr', {}, 3)).toEqual({ kind: 'review', count: 3 })
})

test('first the episode of the deck where the person is, even if older ones were never seen', () => {
  // Episodes 1 to 3 were added after their decks were studied: the path does not go back to them.
  expect(nextStep(decks, season, 'pt-hr', {}, 0)).toEqual({ kind: 'episode', episode: season.episodes[3] })
  expect(nextStep(decks, season, 'pt-hr', finished(second), 0)).toEqual({ kind: 'episode', episode: season.episodes[3] })
})

test('a deck is behind once its lesson is done, even with cards never seen', () => {
  const done = decks.map((d, i) => (i === 3 ? { ...d, lesson_done: true } : d))
  const ahead = finished(...season.episodes.slice(0, 5))
  expect(nextStep(done, season, 'pt-hr', ahead, 0)).toEqual({ kind: 'deck', deck: decks[4] })
})

test('then the exercises of the deck where the person is', () => {
  const ahead = finished(...season.episodes.slice(0, 4))
  expect(nextStep(decks, season, 'pt-hr', ahead, 0)).toEqual({ kind: 'deck', deck: decks[3] })
})

test('an episode skipped on purpose waits for the exercises', () => {
  const skipped = { [progressKey(season, 'pt-hr', season.episodes[3])]: { skipped: true } }
  expect(nextStep(decks, season, 'pt-hr', skipped, 0)).toEqual({ kind: 'deck', deck: decks[3] })
})

test('with every lesson over, the episodes left behind come in order', () => {
  const all = decks.map((d) => ({ ...d, lesson_done: true }))
  expect(nextStep(all, season, 'pt-hr', {}, 0)).toEqual({ kind: 'episode', episode: first })
  expect(nextStep(all, season, 'pt-hr', finished(first), 0)).toEqual({ kind: 'episode', episode: second })
})

test('nothing left when every card was seen and every episode is over', () => {
  const all = decks.map((d) => ({ ...d, seen_count: d.card_count }))
  expect(nextStep(all, season, 'pt-hr', finished(...season.episodes), 0)).toEqual({ kind: 'done' })
})
