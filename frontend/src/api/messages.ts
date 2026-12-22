import { request } from './client'

export interface Message {
  id: string
  sender_id: string
  recipient_id: string
  body: string
  created_at: string
  read_at: string | null
}

/** A stretch of a chat, from the oldest message to the newest. */
export interface Conversation {
  messages: Message[]
  /** Whether there are older ones. */
  more: boolean
}

/** The latest messages or, with `before`, the ones right before that message. */
export const fetchMessages = (friendID: string, before?: string) =>
  request<Conversation>('GET', `/messages/${encodeURIComponent(friendID)}${before ? `?before=${encodeURIComponent(before)}` : ''}`)

export const sendMessage = (friendID: string, body: string, clientId: string = crypto.randomUUID()) =>
  request<Message>('POST', `/messages/${encodeURIComponent(friendID)}`, { client_id: clientId, body })

export const markMessagesRead = (friendID: string) =>
  request<void>('POST', `/messages/${encodeURIComponent(friendID)}/read`)
