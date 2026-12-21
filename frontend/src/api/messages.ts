import { request } from './client'

export interface Message {
  id: string
  sender_id: string
  recipient_id: string
  body: string
  created_at: string
  read_at: string | null
}

export const fetchMessages = (friendID: string) =>
  request<{ messages: Message[] }>('GET', `/messages/${encodeURIComponent(friendID)}`).then((r) => r.messages)

export const sendMessage = (friendID: string, body: string, clientId: string = crypto.randomUUID()) =>
  request<Message>('POST', `/messages/${encodeURIComponent(friendID)}`, { client_id: clientId, body })

export const markMessagesRead = (friendID: string) =>
  request<void>('POST', `/messages/${encodeURIComponent(friendID)}/read`)
