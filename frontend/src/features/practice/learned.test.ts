import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { forgetLesson, learn, learnedIn } from './learned'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

test('remembers the cards of each deck once, and each account has its own', () => {
  learn('ana', 'd1', ['a', 'b'])
  learn('ana', 'd1', ['b', 'c'])
  learn('ana', 'd2', ['x'])
  expect(learnedIn('ana', 'd1')).toEqual(['a', 'b', 'c'])
  expect(learnedIn('bia', 'd1')).toEqual([])
  forgetLesson('ana', 'd1')
  expect(learnedIn('ana', 'd1')).toEqual([])
  expect(learnedIn('ana', 'd2')).toEqual(['x'])
})

test('broken storage never stops a lesson', () => {
  for (const broken of ['{oops', 'null', '{"d1":3}']) {
    localStorage.setItem('zovemse.lesson.ana', broken)
    expect(learnedIn('ana', 'd1')).toEqual([])
  }
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('full', 'QuotaExceededError')
  })
  expect(() => learn('ana', 'd1', ['a'])).not.toThrow()
})
