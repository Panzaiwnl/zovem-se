import { expect, test } from 'vitest'
import type { Conversation, Message } from '../../api/messages'
import { withLatest, withOlder, withSent } from './conversation'

/** Messages number `from` to `to`, one a minute. */
const page = (from: number, to: number, more = false): Conversation => ({
  messages: Array.from({ length: to - from + 1 }, (_, i) => message(from + i)),
  more,
})
const message = (n: number) => ({ id: `m${n}`, created_at: new Date(1_800_000_000_000 + n * 60_000).toISOString() }) as Message
const numbers = (chat: Conversation) => chat.messages.map((m) => Number(m.id.slice(1)))
const count = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

test('news join the messages that were already here', () => {
  expect(withLatest(undefined, page(1, 3))).toEqual(page(1, 3))
  expect(withLatest(page(1, 3), page(1, 5))).toEqual(page(1, 5))
  // Older ones, which no longer come with the news, stay.
  const longer = withLatest(page(1, 100, true), page(3, 102, true))
  expect(numbers(longer)).toEqual(count(1, 102))
  expect(longer.more).toBe(true)
})

test('who saw the start of the chat is not asked to look for more', () => {
  expect(withLatest(page(1, 150, false), page(52, 151, true)).more).toBe(false)
  expect(withLatest(page(1, 100, false), page(1, 100, false)).more).toBe(false)
})

test('after a long time away it starts over, instead of hiding a hole', () => {
  expect(withLatest(page(1, 100), page(201, 300, true))).toEqual(page(201, 300, true))
})

test('a message just sent stays when an answer from before it arrives late', () => {
  expect(numbers(withLatest(page(1, 3), page(1, 2)))).toEqual([1, 2, 3])
})

test('older messages go before, once', () => {
  const all = withOlder(page(101, 200, true), 'm101', page(1, 100, false))
  expect(numbers(all)).toEqual(count(1, 200))
  expect(all.more).toBe(false)
  // The chat started over while they were on their way.
  expect(withOlder(page(301, 400, true), 'm101', page(1, 100, false))).toEqual(page(301, 400, true))
})

test('a message that was sent goes at the end, once', () => {
  expect(numbers(withSent(undefined, message(1)))).toEqual([1])
  expect(numbers(withSent(page(1, 2, true), message(3)))).toEqual([1, 2, 3])
  expect(withSent(page(1, 2, true), message(3)).more).toBe(true)
  expect(numbers(withSent(page(1, 3), message(3)))).toEqual([1, 2, 3])
})
