import type { InteractionState } from '../../characters/interactions'
import type { Choice, Line, Narration, Note, Picture } from '../types'

/**
 * Short ways to write the steps of the Buenos Aires season, where Argentine
 * Spanish is learned in Portuguese. Every text is a draft for a native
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

export const say = (id: string, speaker: 'julian' | 'facundo', es: string, pt: string, more: More = {}): Line => ({
  type: 'line',
  id,
  speaker,
  text: { 'es-AR': es, 'pt-BR': pt },
  ...more,
})

/** An option in Spanish and in Portuguese. Without a reason it is the right one. */
export type Answer = [es: string, pt: string, why?: string]

interface Question extends More {
  speaker: 'julian' | 'facundo'
  /** What was just said, in Spanish and in Portuguese. */
  said: [es: string, pt: string]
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
  text: { 'es-AR': said[0], 'pt-BR': said[1] },
  prompt: { 'pt-BR': prompt },
  answerIn,
  options: options.map(([es, pt, why]) =>
    why ? { text: { 'es-AR': es, 'pt-BR': pt }, why: { 'pt-BR': why } } : { text: { 'es-AR': es, 'pt-BR': pt }, right: true },
  ),
  cards: { 'pt-es': cards },
  ...more,
})
