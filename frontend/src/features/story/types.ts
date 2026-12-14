import type { CharacterId } from '../characters/characters'
import type { InteractionState } from '../characters/interactions'

/** A text in each language that needs it, by language tag. */
export type Localized = Partial<Record<'hr' | 'pt-BR' | 'es-AR', string>>

interface Base {
  /** Unique in the episode. Saved as the place where the person stopped. */
  id: string
  /** What the characters do here, when it is not the usual for the step. */
  interaction?: InteractionState
}

/** The narrator, in the language of whoever studies. */
export interface Narration extends Base {
  type: 'narration'
  text: Localized
}

/** Something to know about how people really talk there. */
export interface Note extends Base {
  type: 'note'
  text: Localized
}

export interface Line extends Base {
  type: 'line'
  speaker: CharacterId
  /** One language is learned and another one translates, in either direction. */
  text: Localized
}

export interface Option {
  text: Localized
  right?: boolean
  /** Why it is wrong, in the language of whoever studies. */
  why?: Localized
}

/** A question inside the conversation. */
export interface Choice extends Base {
  type: 'choice'
  /** What was just said, kept on screen while the person thinks. */
  speaker: CharacterId
  text: Localized
  prompt: Localized
  /** Whether the options are in the language learned or in the person's own. */
  answerIn: 'target' | 'base'
  options: Option[]
  /** Fronts of the cards it practises, by course. The answer counts for them. */
  cards: Record<string, string[]>
}

export type Step = Narration | Note | Line | Choice

export interface Episode {
  id: string
  number: number
  title: Localized
  steps: Step[]
  /** The official deck with its cards, by situation. */
  situation: string
  /** Fronts of the cards listed at the end, by course. */
  vocabulary: Record<string, string[]>
}

/** A trip of Julian, for the courses that teach how people talk there. */
export interface Season {
  id: string
  title: Localized
  courses: string[]
  episodes: Episode[]
}
