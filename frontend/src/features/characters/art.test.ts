import { expect, test } from 'vitest'
import { coverOf, duoHeaderOf } from './art'

test('each course shows its two friends, in both directions', () => {
  for (const [language, friend] of [
    ['hr', 'kat'],
    ['it', 'maggie'],
    ['es', 'facundo'],
    ['en', 'archie'],
    ['ja', 'kimiko'],
    ['fr', 'remy'],
  ]) {
    expect(duoHeaderOf(`pt-${language}`).image).toContain(`julian-${friend}`)
    expect(duoHeaderOf(`${language}-pt`).image).toContain(`julian-${friend}`)
  }
  expect(duoHeaderOf('hr-ja').image).toContain('kat-kimiko')
})

test('only Zagreb and Rio have a cover', () => {
  expect(coverOf('pt-hr')).toContain('julian-kat')
  expect(coverOf('hr-pt')).toContain('cover-julian')
  // Italians meet Maggie first.
  expect(coverOf('it-pt')).toBeUndefined()
  expect(coverOf('fr-pt')).toBeUndefined()
  expect(coverOf('pt-ja')).toBeUndefined()
})
