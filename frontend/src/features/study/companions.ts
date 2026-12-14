import type { Grade } from '../../api/study'
import type { CharacterId } from '../characters/characters'
import { type Cast, type Cue, type InteractionState, speakingOf } from '../characters/interactions'

interface Moment {
  /** Counts the cards shown. */
  turn: number
  /** The answer to the card before this one. */
  grade: Grade | undefined
  revealed: boolean
  speaking: boolean
  /** Who says the cards. */
  lead: CharacterId
  cast: Cast
}

const reactions: Partial<Record<Grade, InteractionState>> = { 1: 'encouragement', 3: 'high_five', 4: 'high_five' }

/** How the characters follow the study. They react while the next card is already there. */
export function studyCue({ turn, grade, revealed, speaking, lead, cast }: Moment): Cue {
  const now = speaking ? speakingOf(cast, lead) : revealed ? 'idle' : 'thinking'
  const reaction = grade && reactions[grade]
  return reaction ? { id: `${turn} graded`, state: reaction, rest: now } : { id: `${turn} ${now}`, state: now }
}

/** What to have ready while a card is on the screen. */
export const studyNext = (cast: Cast, lead: CharacterId): InteractionState[] => [speakingOf(cast, lead), 'high_five', 'encouragement']
