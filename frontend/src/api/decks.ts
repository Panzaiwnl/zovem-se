import { request } from './client'

export interface Card {
  id: string
  deck_id: string
  front: string
  pronunciation: string
  translation: string
  street_equivalent: string | null
  cultural_note: string | null
  register: 'rua' | 'neutro' | 'formal'
  region: string
  profanity_level: number
  native_reviewed: boolean
  /** What a voice should read instead of the front. */
  speak_text: string | null
}

/** Teaches `target_language` to people who speak `base_language`. */
export interface Course {
  code: string
  base_language: string
  base_language_name: string
  target_language: string
  name: string
  place: string
  card_count: number
  sample: Card | null
}

export interface Deck {
  id: string
  name: string
  /** False for the cards the user wrote. */
  official: boolean
  /** What the deck is about. 'alfabeto', 'hiragana' and 'katakana' explain sounds instead of phrases. */
  situation: string
  card_count: number
  seen_count: number
  due_count: number
  /** The episode and exercises are over, so the new cards join the daily review. */
  lesson_done: boolean
}

export interface DeckCards {
  id: string
  name: string
  official: boolean
  target_language: string
  cards: Card[]
  hidden_count: number
}

/** What a user fills in to write a card. */
export type CardInput = Pick<Card, 'front' | 'pronunciation' | 'translation' | 'register'> & { cultural_note: string }

export const fetchCourses = () => request<{ courses: Course[] }>('GET', '/courses').then((r) => r.courses)

export const fetchDecks = (course: string) =>
  request<{ decks: Deck[] }>('GET', `/decks?course=${encodeURIComponent(course)}`).then((r) => r.decks)

/** Called at the end of the exercises of a deck. */
export const completeLesson = (id: string) => request<void>('POST', `/decks/${encodeURIComponent(id)}/lesson`)

export const fetchDeckCards = (id: string) => request<DeckCards>('GET', `/decks/${encodeURIComponent(id)}/cards`)

/** Goes to the user's own deck in the course of the account. */
export const createCard = (card: CardInput) => request<Card>('POST', '/cards', card)

export const updateCard = (id: string, card: CardInput) => request<Card>('PUT', `/cards/${encodeURIComponent(id)}`, card)

export const deleteCard = (id: string) => request<void>('DELETE', `/cards/${encodeURIComponent(id)}`)
