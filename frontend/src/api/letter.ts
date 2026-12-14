import { request } from './client'

/** A page for a single account. Its words only exist on the server. */
export interface Letter {
  name: string
  title: string
  text: string[]
  intro: string
  cards: { front: string; pronunciation: string; meaning: string }[]
  closing: string
  signature: string
  continue: string
}

export const fetchLetter = () => request<Letter>('GET', '/letter')
