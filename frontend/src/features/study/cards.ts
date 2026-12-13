import type { Grade, ReviewResult, StudyCardData } from '../../api/study'
import type { DelayUnit } from '../../i18n/pt'

/** A card in the session. `delays` is null until the server recalculates it. */
export type SessionCard = Omit<StudyCardData, 'delays'> & { delays: number[] | null }

/** Takes the first card out. A wrong answer sends it to the end. */
export function answerFirst([first, ...rest]: SessionCard[], grade: Grade): SessionCard[] {
  if (!first || grade !== 1) return rest
  return [...rest, { ...first, new: false, delays: null }]
}

export function applyResults(queue: SessionCard[], results: ReviewResult[]): SessionCard[] {
  return queue.map((card) => {
    const result = results.find((r) => r.card_id === card.id)
    return result ? { ...card, delays: result.delays } : card
  })
}

/** Rounds a delay to the unit people would say it in. */
export function readableDelay(seconds: number): [number, DelayUnit] {
  const days = seconds / 86_400
  if (days < 1) return [Math.max(1, Math.round(seconds / 60)), 'minute']
  if (days < 30) return [Math.round(days), 'day']
  if (days < 365) return [Math.round(days / 30.4), 'month']
  return [Math.round(days / 36.5) / 10, 'year']
}
