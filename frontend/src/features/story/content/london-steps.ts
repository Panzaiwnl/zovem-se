import type { InteractionState } from '../../characters/interactions'
import type { Choice, Line, Narration, Note, Picture } from '../types'

/**
 * Short ways to write the steps of the London season, where British
 * English is learned in Portuguese. Every text is a draft for a native
 * speaker to review.
 */

interface More {
  interaction?: InteractionState
  /** Swearing of level 2 or 3: only for who chose to see it. */
  profanity?: boolean
  picture?: Picture
}

export const tell = (id: string, pt: string, more: More = {}): Narration => ({
  type: 'narration',
  id,
  text: { 'pt-BR': pt },
  ...more,
})

export const note = (id: string, pt: string, more: More = {}): Note => ({ type: 'note', id, text: { 'pt-BR': pt }, ...more })

export const say = (id: string, speaker: 'julian' | 'archie', en: string, pt: string, more: More = {}): Line => ({
  type: 'line',
  id,
  speaker,
  text: { 'en-GB': en, 'pt-BR': pt },
  ...more,
})

/** An option in English and in Portuguese. Without a reason it is the right one. */
export type Answer = [en: string, pt: string, why?: string]

interface Question extends More {
  speaker: 'julian' | 'archie'
  /** What was just said, in English and in Portuguese. */
  said: [en: string, pt: string]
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
  text: { 'en-GB': said[0], 'pt-BR': said[1] },
  prompt: { 'pt-BR': prompt },
  answerIn,
  options: options.map(([en, pt, why]) =>
    why ? { text: { 'en-GB': en, 'pt-BR': pt }, why: { 'pt-BR': why } } : { text: { 'en-GB': en, 'pt-BR': pt }, right: true },
  ),
  cards: { 'pt-en': cards },
  ...more,
})
