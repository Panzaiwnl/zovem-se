import type { City } from '../courses/city'
import type { CharacterId } from '../characters/characters'
import type { InteractionState } from '../characters/interactions'

/** A text in each language that needs it, by language tag. */
export type Localized = Partial<Record<'hr' | 'pt-BR' | 'es-AR' | 'it' | 'en-GB' | 'ja' | 'fr-FR', string>>

interface Base {
  /** Unique in the episode. Saved as the place where the person stopped. */
  id: string
  /** What the characters do here, when it is not the usual for the step. */
  interaction?: InteractionState
  /** Only for these courses. Without it, for all of them. */
  courses?: string[]
  /** Has swearing of level 2 or 3: only for who chose to see it. */
  profanity?: boolean
}

/** The narrator, in the language of whoever studies. */
export interface Narration extends Base {
  type: 'narration'
  text: Localized
  /** Who tells it, in the first person, by course. */
  narrator?: Record<string, CharacterId>
  /** In place of the one of the episode. */
  picture?: Picture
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
  /**
   * The language really said. When it is the one of whoever studies, the
   * other text is only its equivalent, and shows as such.
   */
  spoken?: string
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
  /** Shows the text in the language of whoever studies, to be said in the other one. */
  textIn?: 'base'
  prompt: Localized
  /** Whether the options are in the language learned or in the person's own. */
  answerIn: 'target' | 'base'
  options: Option[]
  /** Fronts of the cards it practises, by course. The answer counts for them. */
  cards: Record<string, string[]>
}

export type Step = Narration | Note | Line | Choice

/** A line to put together from its words. It comes from the hints of the course (hints.ts), not from the episode. */
export interface Build extends Base {
  type: 'build'
  speaker: CharacterId
  /** The whole line, shown once it is solved. */
  text: Localized
  /** It is put together before it is said, and solving it says it. */
  reply: boolean
  words: string[]
  /** A word that does not belong. */
  extra?: string
  /** What the words mean together, in the language of whoever studies. */
  meaning: string
}

/** A drawing of the place with the characters in it. */
export interface Picture {
  image: string
  /**
   * A drawing taller than the stage shows only a part: where it is, from the
   * top (0) to the bottom (100). Without it, the stage fits the whole drawing.
   */
  from?: number
}

export interface Episode {
  id: string
  number: number
  title: Localized
  /** Where it happens. */
  place?: string
  /** Shown while it is narrated. */
  picture?: Picture
  /** Shown when the episode is over. */
  ending?: Picture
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
  /** Where it happens, when it is not where the language of the course is spoken. */
  city?: City
  /** The same episodes for more than one course keep apart where each one stopped. */
  progressByCourse?: boolean
}
