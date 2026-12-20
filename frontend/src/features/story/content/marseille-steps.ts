import type { CharacterId } from '../../characters/characters'
import type { Choice, Line, Narration, Note } from '../types'

/**
 * Short ways to write the steps of the Marseille season. Both courses see the
 * same week: Julian tells it to whoever learns French and Rémy to whoever
 * learns Portuguese. Each course has its own questions, and some of its own
 * lines. In French, the space before ? ! : ; is one that never breaks the line.
 */
type Course = 'pt-fr' | 'fr-pt'
type Who = Extract<CharacterId, 'julian' | 'remy'>

/** What happens, as Julian tells it in Portuguese and as Rémy tells it in French. */
export const tell = (id: string, julian: string, remy: string): Narration => ({
  type: 'narration',
  id,
  text: { 'pt-BR': julian, 'fr-FR': remy },
  narrator: { 'pt-fr': 'julian', 'fr-pt': 'remy' },
})

/** About French, in Portuguese, and about Portuguese, in French. They are not the same note. */
export const note = (id: string, aboutFrench: string, aboutPortuguese: string): Note => ({
  type: 'note',
  id,
  text: { 'pt-BR': aboutFrench, 'fr-FR': aboutPortuguese },
})

/** A line, for both courses or only for one. */
export const say = (id: string, speaker: Who, fr: string, pt: string, course?: Course): Line => ({
  type: 'line',
  id,
  speaker,
  text: { 'fr-FR': fr, 'pt-BR': pt },
  ...(course && { courses: [course] }),
})

/** An option in French and in Portuguese. Without a reason it is the right one. */
type Answer = [fr: string, pt: string, why?: string]

interface Question {
  speaker: Who
  /** What was just said, in French and in Portuguese. */
  said: [fr: string, pt: string]
  /** In the language of whoever studies, as the reasons are. */
  prompt: string
  options: Answer[]
  /** Fronts of the cards it practises. */
  cards: string[]
}

export const ask = (id: string, course: Course, { speaker, said, prompt, options, cards }: Question): Choice => {
  const base = course === 'pt-fr' ? 'pt-BR' : 'fr-FR'
  return {
    type: 'choice',
    id,
    courses: [course],
    speaker,
    text: { 'fr-FR': said[0], 'pt-BR': said[1] },
    prompt: { [base]: prompt },
    answerIn: 'target',
    options: options.map(([fr, pt, why]) => ({ text: { 'fr-FR': fr, 'pt-BR': pt }, ...(why ? { why: { [base]: why } } : { right: true }) })),
    cards: { [course]: cards },
  }
}
