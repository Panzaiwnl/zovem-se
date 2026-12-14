import { expect, test } from 'vitest'
import { seasons } from '../story/story'
import { people, voices } from './samples'
import { scenesOf } from './scenes'

test('drawings belong to seasons that exist', () => {
  expect(seasons.map((season) => season.id)).toEqual(expect.arrayContaining(Object.keys(scenesOf)))
})

test('everyone can be heard', () => {
  for (const { phrase } of people) expect(voices[phrase]).toBeTruthy()
})
