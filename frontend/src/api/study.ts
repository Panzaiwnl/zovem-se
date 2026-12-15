import { request } from './client'
import type { Card } from './decks'

/** 1 wrong, 2 hard, 3 good, 4 easy. */
export type Grade = 1 | 2 | 3 | 4

export interface StudyCardData extends Card {
  new: boolean
  /** Seconds until the card comes back, for each grade in order. */
  delays: number[]
}

export interface StudyQueue {
  target_language: string
  cards: StudyCardData[]
  next_due_at: string | null
}

export interface Review {
  /** Makes it safe to send the same answer again. */
  id: string
  card_id: string
  grade: Grade
  client_time: string
}

export interface ReviewResult {
  card_id: string
  delays: number[]
}

export interface StudyStats {
  /** Days in a row with at least one answer. */
  streak: number
  studied_today: boolean
  answers_today: number
  right_today: number
  /** Since the account was made. */
  total_answers: number
  total_right: number
  /** Cards that wait three weeks or more to come back. */
  known_cards: number
  days_studied: number
  best_streak: number
}

export const fetchStats = () => request<StudyStats>('GET', '/study/stats')

/** Cards of a course answered wrong in the last 30 days, the most missed first. */
export const fetchMistakes = (course: string) =>
  request<{ cards: Card[] }>('GET', `/study/mistakes?course=${encodeURIComponent(course)}`)

export const fetchQueue = (deck: string) =>
  request<StudyQueue>('GET', `/study/queue?deck=${encodeURIComponent(deck)}`)

export const sendReviews = (reviews: Review[]) =>
  request<{ results: ReviewResult[] }>('POST', '/study/review', { reviews }).then((r) => r.results)

export const resetToday = () => request<void>('POST', '/study/reset-today')

export const resetDeck = (id: string) => request<void>('POST', `/decks/${encodeURIComponent(id)}/reset`)
