import { expect, test } from 'vitest'
import { dayOf, whenOf } from './when'

const now = new Date(2026, 11, 21, 0, 30)
const at = (year: number, month: number, day: number, hour: number, minute = 0) => new Date(year, month - 1, day, hour, minute).toISOString()

test('the day is said the way people say it', () => {
  expect(dayOf(at(2026, 12, 21, 0, 10), 'pt', now)).toBe('hoje')
  // Minutes ago, but before midnight.
  expect(dayOf(at(2026, 12, 20, 23, 50), 'pt', now)).toBe('ontem')
  expect(dayOf(at(2026, 12, 20, 0, 5), 'hr', now)).toBe('jučer')
  expect(dayOf(at(2026, 12, 18, 9), 'pt', now)).toBe('18 de dezembro')
  expect(dayOf(at(2025, 12, 18, 9), 'pt', now)).toBe('18 de dezembro de 2025')
  // The clock of the device may be a little late.
  expect(dayOf(at(2026, 12, 22, 0, 1), 'pt', now)).toBe('hoje')
})

test('in a list, today shows the hour and the other days show the day', () => {
  expect(whenOf(at(2026, 12, 21, 0, 10), 'pt', now)).toBe('00:10')
  expect(whenOf(at(2026, 12, 20, 22, 30), 'pt', now)).toBe('ontem')
  expect(whenOf(at(2026, 12, 18, 22, 30), 'pt', now)).toBe('18 de dez.')
})
