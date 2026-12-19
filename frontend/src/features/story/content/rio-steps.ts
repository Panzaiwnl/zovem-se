import type { InteractionState } from '../../characters/interactions'
import type { Choice, Line, Narration, Note, Picture } from '../types'

/**
 * Short ways to write the steps of the Rio season, where Portuguese is
 * learned in Croatian. Every text is a draft for a native speaker to review.
 */

interface More {
  interaction?: InteractionState
  /** Swearing of level 2 or 3: only for who chose to see it. */
  profanity?: boolean
  picture?: Picture
}

export const tell = (id: string, hr: string, more: More = {}): Narration => ({
  type: 'narration',
  id,
  text: { hr },
  ...more,
})

export const note = (id: string, hr: string, more: More = {}): Note => ({ type: 'note', id, text: { hr }, ...more })

export const say = (id: string, speaker: 'julian' | 'kat', pt: string, hr: string, more: More = {}): Line => ({
  type: 'line',
  id,
  speaker,
  text: { hr, 'pt-BR': pt },
  ...more,
})

/** An option in Portuguese and in Croatian. Without a reason it is the right one. */
export type Answer = [pt: string, hr: string, why?: string]

interface Question extends More {
  speaker: 'julian' | 'kat'
  /** What was just said, in Portuguese and in Croatian. */
  said: [pt: string, hr: string]
  prompt: string
  answerIn: 'target' | 'base'
  options: Answer[]
  /** Fronts of the cards it practises. */
  cards: string[]
}

export const ask = (id: string, { speaker, said, prompt, answerIn, options, cards, ...more }: Question): Choice => ({
  type: 'choice',
  id,
  speaker,
  text: { 'pt-BR': said[0], hr: said[1] },
  prompt: { hr: prompt },
  answerIn,
  options: options.map(([pt, hr, why]) => (why ? { text: { hr, 'pt-BR': pt }, why: { hr: why } } : { text: { hr, 'pt-BR': pt }, right: true })),
  cards: { 'hr-pt': cards },
  ...more,
})
