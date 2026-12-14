import { expect, test } from 'vitest'
import { postcardOf } from './postcards'

test.each([
  ['it', 5],
  ['hr', 7],
])('a different postcard each day in %s', (language, count) => {
  const days = Array.from({ length: count }, (_, i) => 28 + i).map((day) => postcardOf(language, new Date(2026, 0, day)))
  expect(new Set(days).size).toBe(count)
  expect(postcardOf(language, new Date(2026, 0, 28 + count))).toBe(days[0])
})

test('languages without drawings have no postcard', () => {
  expect(postcardOf('pt-BR', new Date())).toBeUndefined()
  expect(postcardOf(undefined, new Date())).toBeUndefined()
})
