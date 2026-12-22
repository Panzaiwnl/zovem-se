import { beforeEach, describe, expect, test } from 'vitest'
import { addRecent, findEmoji, isPlaceFlag, keepEmoji, keptEmoji, loadEmoji, tones, withTone } from './emoji'

beforeEach(() => localStorage.clear())

const languages = ['pt', 'hr', 'es', 'it', 'en', 'ja', 'fr']

test.each(languages)('every emoji has a name in %s', async (language) => {
  const groups = await loadEmoji(language)
  expect(groups).toHaveLength(8)
  for (const { char, name } of groups.flat()) expect(name, char).toBeTruthy()
})

describe('the search', () => {
  const chars = async (language: string, typed: string) => findEmoji(await loadEmoji(language), typed).map(({ char }) => char)

  test.each([
    ['pt', 'coração vermelho', '❤️'],
    ['pt', 'CORACAO', '❤️'],
    ['pt', 'brasil', '🇧🇷'],
    ['hr', 'srce', '❤️'],
    ['en', 'pizza', '🍕'],
    ['ja', '犬', '🐶'],
    ['fr', 'fete', '🎉'],
  ])('in %s, "%s" finds %s', async (language, typed, char) => {
    expect(await chars(language, typed)).toContain(char)
  })

  test('looks for the start of words', async () => {
    expect(await chars('pt', 'rasil')).not.toContain('🇧🇷')
  })

  test('finds nothing for what does not exist', async () => {
    expect(await chars('pt', 'xyzxyz')).toEqual([])
  })
})

test('the tone goes to every person in the emoji', () => {
  expect(withTone('👋', tones[3])).toBe('👋🏽')
  expect(withTone('✌️', tones[1])).toBe('✌🏻')
  expect(withTone('👩‍❤️‍👨', tones[5])).toBe('👩🏿‍❤️‍👨🏿')
  expect(withTone('👋', '')).toBe('👋')
})

test('tells the flags of places from the other ones', () => {
  expect(['🇧🇷', '🏴󠁧󠁢󠁥󠁮󠁧󠁿'].every(isPlaceFlag)).toBe(true)
  expect(['🏁', '🏴', '🏴‍☠️', '🏳️‍🌈'].some(isPlaceFlag)).toBe(false)
})

test('keeps the last ones first, once each, up to a limit', () => {
  expect(addRecent(['😀', '🎉'], '🎉')).toEqual(['🎉', '😀'])
  expect(addRecent(Array.from({ length: 32 }, (_, i) => `${i}`), '🎉')).toHaveLength(32)
})

test('what was kept wrong on the device is ignored', () => {
  localStorage.setItem('zovemse.emoji', '{"recent":[1,"🎉"],"tone":"x"}')
  expect(keptEmoji()).toEqual({ recent: ['🎉'], tone: '' })
  localStorage.setItem('zovemse.emoji', 'not json')
  expect(keptEmoji()).toEqual({ recent: [], tone: '' })
  keepEmoji({ tone: tones[2] })
  expect(keptEmoji().tone).toBe(tones[2])
})
