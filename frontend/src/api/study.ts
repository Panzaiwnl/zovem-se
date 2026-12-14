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
  /** New cards held back by the daily limit. */
  new_waiting: number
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
}

export const fetchStats = () => request<StudyStats>('GET', '/study/stats')

export const fetchQueue = (deck: string) =>
  request<StudyQueue>('GET', `/study/queue?deck=${encodeURIComponent(deck)}`)

export const sendReviews = (reviews: Review[]) =>
  request<{ results: ReviewResult[] }>('POST', '/study/review', { reviews }).then((r) => r.results)

export const resetToday = () => request<void>('POST', '/study/reset-today')

export const resetDeck = (id: string) => request<void>('POST', `/decks/${encodeURIComponent(id)}/reset`)
