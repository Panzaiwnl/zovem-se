import { expect, test } from 'vitest'
import maps from './maps.json'
import { curiositiesOf, placeOf, timeIn } from './places'

const courses = ['pt-hr', 'pt-es', 'pt-it', 'pt-en', 'pt-ja', 'pt-fr', 'fr-pt', 'hr-pt', 'hr-ja', 'ja-pt', 'es-pt', 'it-pt', 'en-pt']

test('every course has its place on the map and three facts', () => {
  for (const course of courses) {
    const place = placeOf(course)!
    expect(place.facts).toHaveLength(3)
    const { country, x, y } = maps[place.map]
    expect(country).toMatch(/^M/)
    expect(x > 0 && x < 200 && y > 0 && y < 150).toBe(true)
  }
  expect(placeOf('pt-hr')!.country).toBe('Croácia')
  expect(placeOf('hr-pt')!.country).toBe('Brazil')
  expect(placeOf('xx-yy')).toBeUndefined()
})

test('the clock is the one of the country', () => {
  const noon = new Date('2026-01-10T12:00:00Z')
  expect(timeIn(placeOf('pt-hr')!.timeZone, noon, 'pt')).toBe('13:00')
  expect(timeIn(placeOf('pt-ja')!.timeZone, noon, 'pt')).toBe('21:00')
  expect(timeIn(placeOf('hr-pt')!.timeZone, noon, 'hr')).toBe('09:00')
})

test('curiosities show every fact and tip once, and start with another fact the next day', () => {
  for (const course of courses) {
    const all = curiositiesOf(course, new Date(2026, 0, 10))
    expect(new Set(all.map((c) => c.text)).size).toBe(9)
    expect(all).toHaveLength(9)
    expect(curiositiesOf(course, new Date(2026, 0, 11))[0]).not.toEqual(all[0])
  }
  expect(curiositiesOf('xx-yy', new Date())).toEqual([])
})
