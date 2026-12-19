import { request } from './client'

export interface LetterWord {
  front: string
  pronunciation: string
  meaning: string
}

export interface LetterPhoto {
  /** Names the file, which only the server has. */
  name: string
  alt: string
}

/** A page for a single account. Its words and photos only exist on the server. */
export interface Letter {
  name: string
  title: string
  subtitle: string
  cover: LetterPhoto
  ticket: { title: string; from: string; to: string; details: { label: string; value: string }[]; note: string }
  intro: string
  /** Each photo teaches a word. */
  photos: (LetterPhoto & { caption: string; card: LetterWord })[]
  cards: LetterWord[]
  text: string[]
  continue: string
}

export const fetchLetter = () => request<Letter>('GET', '/letter')

export const letterPhotoUrl = (name: string) => `/api/letter/photos/${encodeURIComponent(name)}`
