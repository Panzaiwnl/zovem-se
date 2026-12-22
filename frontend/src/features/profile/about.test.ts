import { expect, test } from 'vitest'
import server from '../../../../backend/internal/httpapi/about.go?raw'
import database from '../../../../backend/db/migrations/00018_about.sql?raw'
import { countries, interests, languageLevels, maxBio, maxInterests, maxLanguages, named, nameOf, spokenLanguages } from './about'

const listOf = (name: string) => new RegExp(`${name}\\s+= strings\\.Fields\\(\`([^\`]*)\``).exec(server)![1].trim().split(/\s+/)
const limitOf = (name: string) => Number(new RegExp(`${name}\\s+= (\\d+)`).exec(server)![1])

test('the options are the ones the server takes', () => {
  expect(countries).toEqual(listOf('countries'))
  expect(spokenLanguages).toEqual(listOf('spokenLanguages'))
  expect(languageLevels).toEqual(listOf('languageLevels'))
  expect(interests).toEqual(listOf('interests'))
  expect([maxBio, maxLanguages, maxInterests]).toEqual([limitOf('maxBioLength'), limitOf('maxLanguages'), limitOf('maxInterests')])
  for (const interest of interests) expect(database).toContain(`'${interest}'`)
})

test('every country and language has a name in the languages of the app', () => {
  for (const reader of ['pt', 'hr', 'es', 'it', 'en', 'ja', 'fr']) {
    for (const code of countries) expect(nameOf('region', code, reader)).not.toBe(code)
    for (const code of spokenLanguages) expect(nameOf('language', code, reader).toLowerCase()).not.toBe(code)
  }
  expect(nameOf('language', 'hr', 'pt')).toBe('Croata')
  // Accents do not go to the end of the list.
  const names = named('region', countries, 'pt').map(({ name }) => name)
  expect(names.indexOf('África do Sul')).toBeLessThan(names.indexOf('Brasil'))
})
