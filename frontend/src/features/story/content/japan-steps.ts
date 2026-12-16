import type { CharacterId } from '../../characters/characters'
import type { InteractionState } from '../../characters/interactions'
import type { Choice, Line, Narration, Note, Picture } from '../types'

/**
 * Short ways to write the steps of the seasons with Kimiko: Japanese learned
 * in Portuguese or in Croatian, and Portuguese learned in Japanese. Every text
 * is a draft for a native speaker to review.
 */

interface More {
  interaction?: InteractionState
  picture?: Picture
}

/** An option in the language studied and in the language of whoever studies. Without a reason it is the right one. */
export type Answer = [studied: string, own: string, why?: string]

interface Question extends More {
  speaker: CharacterId
  /** What was just said, in the language studied and in the language of whoever studies. */
  said: [studied: string, own: string]
  prompt: string
  answerIn: 'target' | 'base'
  options: Answer[]
  /** Fronts of the cards it practises. */
  cards: string[]
}

/** The steps for one course: `base` is the language of whoever studies it, `target` the one studied. */
export function stepsOf(base: 'pt-BR' | 'hr' | 'ja', course: string, target: 'ja' | 'pt-BR' = 'ja') {
  const tell = (id: string, text: string, more: More = {}): Narration => ({ type: 'narration', id, text: { [base]: text }, ...more })

  const note = (id: string, text: string, more: More = {}): Note => ({ type: 'note', id, text: { [base]: text }, ...more })

  const say = (id: string, speaker: CharacterId, studied: string, own: string, more: More = {}): Line => ({
    type: 'line',
    id,
    speaker,
    text: { [target]: studied, [base]: own },
    ...more,
  })

  const ask = (id: string, { speaker, said, prompt, answerIn, options, cards, ...more }: Question): Choice => ({
    type: 'choice',
    id,
    speaker,
    text: { [target]: said[0], [base]: said[1] },
    prompt: { [base]: prompt },
    answerIn,
    options: options.map(([studied, own, why]) =>
      why ? { text: { [target]: studied, [base]: own }, why: { [base]: why } } : { text: { [target]: studied, [base]: own }, right: true },
    ),
    cards: { [course]: cards },
    ...more,
  })

  return { tell, note, say, ask }
}
