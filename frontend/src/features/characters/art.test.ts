import { expect, test } from 'vitest'
import { coverOf, duoHeaderOf } from './art'

const course = (base_language: string, target_language: string) => ({ base_language, target_language })

test('each course shows its two friends, in both directions', () => {
  for (const [language, friend] of [
    ['hr', 'kat'],
    ['it', 'maggie'],
    ['es-AR', 'facundo'],
    ['en-GB', 'archie'],
    ['ja', 'kimiko'],
  ]) {
    expect(duoHeaderOf(course('pt-BR', language)).image).toContain(`julian-${friend}`)
    expect(duoHeaderOf(course(language, 'pt-BR')).image).toContain(`julian-${friend}`)
  }
  expect(duoHeaderOf(course('hr', 'ja')).image).toContain('kat-kimiko')
})

test('only Zagreb and Rio have a cover', () => {
  expect(coverOf(course('pt-BR', 'hr'))).toContain('julian-kat')
  expect(coverOf(course('hr', 'pt-BR'))).toContain('cover-julian')
  // Italians meet Maggie first.
  expect(coverOf(course('it', 'pt-BR'))).toBeUndefined()
  expect(coverOf(course('pt-BR', 'ja'))).toBeUndefined()
})
