import type { Grade } from '../../api/study'
import type { CharacterId } from '../characters/characters'
import { type Cue, type InteractionState, julianAndKat } from '../characters/interactions'

interface Moment {
  /** Counts the cards shown. */
  turn: number
  /** The answer to the card before this one. */
  grade: Grade | undefined
  revealed: boolean
  speaking: boolean
  /** Who says the cards. */
  lead: CharacterId
}

const reactions: Partial<Record<Grade, InteractionState>> = { 1: 'encouragement', 3: 'high_five', 4: 'high_five' }

/** How the characters follow the study. They react while the next card is already there. */
export function studyCue({ turn, grade, revealed, speaking, lead }: Moment): Cue {
  const now = speaking ? julianAndKat.speaking[lead] : revealed ? 'idle' : 'thinking'
  const reaction = grade && reactions[grade]
  return reaction ? { id: `${turn} graded`, state: reaction, rest: now } : { id: `${turn} ${now}`, state: now }
}

/** What to have ready while a card is on the screen. */
export const studyNext = (lead: CharacterId): InteractionState[] => [julianAndKat.speaking[lead], 'high_five', 'encouragement']
