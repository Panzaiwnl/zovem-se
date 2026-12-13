import { request } from './client'

export interface Card {
  id: string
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
  card_count: number
  seen_count: number
  due_count: number
}

export interface DeckCards {
  id: string
  name: string
  target_language: string
  cards: Card[]
  hidden_count: number
}

export const fetchCourses = () => request<{ courses: Course[] }>('GET', '/courses').then((r) => r.courses)

export const fetchDecks = (course: string) =>
  request<{ decks: Deck[] }>('GET', `/decks?course=${encodeURIComponent(course)}`).then((r) => r.decks)

export const fetchDeckCards = (id: string) => request<DeckCards>('GET', `/decks/${encodeURIComponent(id)}/cards`)
