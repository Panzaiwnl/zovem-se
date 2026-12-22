import { renderHook } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import type { Friend } from '../../api/friends'
import type { Message } from '../../api/messages'
import { useChatMessageSound, useFriendsMessageSound } from './messageSound'

const play = vi.hoisted(() => vi.fn())
vi.mock('../practice/effects', () => ({ playEffect: play }))

beforeEach(() => play.mockClear())

const friend = (id: string, at?: string, mine = false) =>
  ({ id, last_message: at ? { body: 'oi', created_at: at, mine } : undefined }) as Friend

test('a new message from a friend rings once, but not what was already there', () => {
  const { rerender } = renderHook(({ list, open }) => useFriendsMessageSound(list, open), {
    initialProps: { list: [friend('a', '2026-12-21T10:00:00Z')], open: undefined as string | undefined },
  })
  expect(play).not.toHaveBeenCalled()
  rerender({ list: [friend('a', '2026-12-21T10:05:00Z'), friend('b', '2026-12-21T10:06:00Z')], open: undefined })
  expect(play).toHaveBeenCalledTimes(1)
  rerender({ list: [friend('a', '2026-12-21T10:05:00Z'), friend('b', '2026-12-21T10:06:00Z')], open: undefined })
  expect(play).toHaveBeenCalledTimes(1)
})

test('my own messages and the open chat make no sound in the header', () => {
  const { rerender } = renderHook(({ list, open }) => useFriendsMessageSound(list, open), {
    initialProps: { list: [friend('a', '2026-12-21T10:00:00Z')], open: 'a' as string | undefined },
  })
  rerender({ list: [friend('a', '2026-12-21T10:05:00Z')], open: 'a' })
  rerender({ list: [friend('a', '2026-12-21T10:06:00Z', true)], open: undefined })
  expect(play).not.toHaveBeenCalled()
})

const message = (id: string, sender: string) => ({ id, sender_id: sender }) as Message

test('the open chat rings for the friend, not for me', () => {
  const { rerender } = renderHook(({ list }) => useChatMessageSound(list, 'a'), { initialProps: { list: [message('1', 'a')] } })
  rerender({ list: [message('1', 'a'), message('2', 'me')] })
  expect(play).not.toHaveBeenCalled()
  rerender({ list: [message('1', 'a'), message('2', 'me'), message('3', 'a')] })
  expect(play).toHaveBeenCalledTimes(1)
})

test('older messages, which come before the ones on the screen, make no sound', () => {
  const { rerender } = renderHook(({ list }) => useChatMessageSound(list, 'a'), { initialProps: { list: [message('8', 'a'), message('9', 'me')] } })
  rerender({ list: [message('6', 'a'), message('7', 'a'), message('8', 'a'), message('9', 'me')] })
  expect(play).not.toHaveBeenCalled()
  rerender({ list: [message('6', 'a'), message('7', 'a'), message('8', 'a'), message('9', 'me'), message('10', 'a')] })
  expect(play).toHaveBeenCalledTimes(1)
})
