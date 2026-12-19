import { expect, test } from 'vitest'
import { answerFirst, applyResults, readableDelay, type SessionCard } from './cards'

const card = (id: string, fresh = true) => ({ id, new: fresh, delays: [60, 1, 2, 3] }) as SessionCard

test('a right answer leaves the session, a wrong one goes to the end', () => {
  const queue = [card('a'), card('b')]
  expect(answerFirst(queue, 3).map((c) => c.id)).toEqual(['b'])
  const wrong = answerFirst(queue, 1)
  expect(wrong.map((c) => c.id)).toEqual(['b', 'a'])
  expect(wrong[1]).toMatchObject({ new: false, delays: null })
  expect(answerFirst([], 1)).toEqual([])
})

test('results from the server update the delays, keeping the latest per card', () => {
  const [a, b] = applyResults(
    [card('a'), card('b')],
    [
      { card_id: 'b', delays: [60, 1, 1, 1] },
      { card_id: 'b', delays: [60, 9, 9, 9] },
    ],
  )
  expect(a.delays).toEqual([60, 1, 2, 3])
  expect(b.delays).toEqual([60, 9, 9, 9])
})

test('delays in the unit people would say', () => {
  const day = 86_400
  expect([60, day, 1.2 * day, 7.5 * day, 29 * day, 31 * day, 61 * day, 400 * day].map(readableDelay)).toEqual([
    [1, 'minute'],
    [1, 'day'],
    [1, 'day'],
    [8, 'day'],
    [29, 'day'],
    [1, 'month'],
    [2, 'month'],
    [1.1, 'year'],
  ])
})
