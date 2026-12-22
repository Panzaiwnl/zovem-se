import { expect, test } from 'vitest'
import { errorText, textsFor } from '.'
import { es } from './es'
import { hr } from './hr'
import { en } from './en'
import { fr } from './fr'
import { it } from './it'
import { ja } from './ja'
import { pt } from './pt'

test('every language translates every error and region', () => {
  for (const t of [hr, es, it, en, ja, fr]) {
    expect(Object.keys(t.errors).sort()).toEqual(Object.keys(pt.errors).sort())
    expect(Object.keys(t.regions).sort()).toEqual(Object.keys(pt.regions).sort())
  }
})

test('Croatian plurals', () => {
  expect([1, 2, 5, 11, 12, 21, 22, 114].map(hr.cardCount)).toEqual([
    '1 kartica',
    '2 kartice',
    '5 kartica',
    '11 kartica',
    '12 kartica',
    '21 kartica',
    '22 kartice',
    '114 kartica',
  ])
})

test('falls back to Portuguese and to the server message', () => {
  expect(textsFor('de-DE')).toBe(pt)
  expect(textsFor('fr-FR')).toBe(fr)
  expect(textsFor('es-AR')).toBe(es)
  expect(textsFor('it')).toBe(it)
  expect(textsFor('ja-JP')).toBe(ja)
  expect(errorText(pt, { code: 'brand_new', message: 'Mensagem do servidor' })).toBe('Mensagem do servidor')
  expect(errorText(pt, null)).toBeUndefined()
})

test('the name of the like button follows the punctuation of each language', () => {
  expect(pt.feed.likeLabel('2 curtidas')).toBe('Curtir: 2 curtidas')
  expect(fr.feed.likeLabel('2 j’aime')).toBe('J’aime\u00a0: 2 j’aime')
  expect(ja.feed.likeLabel('いいね2件')).toBe('いいね：いいね2件')
})
