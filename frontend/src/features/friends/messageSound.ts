import { useEffect, useRef } from 'react'
import type { Friend } from '../../api/friends'
import type { Message } from '../../api/messages'
import { playEffect } from '../practice/effects'

/**
 * Plays a sound when a friend writes, from the list of friends that the header
 * checks every 30 seconds. What was there when the page opened makes no sound,
 * and neither does the chat that is open, which plays its own.
 */
export function useFriendsMessageSound(friends: Friend[] | undefined, openChat: string | undefined) {
  const seen = useRef<Map<string, string>>()
  useEffect(() => {
    if (!friends) return
    const first = !seen.current
    seen.current ??= new Map()
    let ring = false
    for (const friend of friends) {
      const last = friend.last_message
      if (!last || last.mine) continue
      const before = seen.current.get(friend.id)
      seen.current.set(friend.id, last.created_at)
      if (!first && friend.id !== openChat && (!before || last.created_at > before)) ring = true
    }
    if (ring) playEffect('message')
  }, [friends, openChat])
}

/**
 * Plays a sound when a new message from the friend arrives in the open chat.
 * Older ones, which come before those already there, make no sound.
 */
export function useChatMessageSound(messages: Message[] | undefined, friendID: string) {
  const seen = useRef<{ friend: string; ids: Set<string> }>()
  useEffect(() => {
    if (!messages) return
    if (seen.current?.friend !== friendID) {
      seen.current = { friend: friendID, ids: new Set(messages.map((m) => m.id)) }
      return
    }
    const ids = seen.current.ids
    const known = messages.findIndex((m) => ids.has(m.id))
    const arrived = messages.slice(known + 1).some((m) => !ids.has(m.id) && m.sender_id === friendID)
    for (const m of messages) ids.add(m.id)
    if (arrived) playEffect('message')
  }, [messages, friendID])
}
