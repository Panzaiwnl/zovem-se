import type { Card } from '../../api/decks'
import type { Grade } from '../../api/study'
import { clipOf, type Cue, julianAndKat, sayingMs } from '../characters/interactions'
import { croatia } from './content/croatia'
import { rio } from './content/rio'
import type { Choice, Episode, Localized, Season, Step } from './types'

export const seasons: Season[] = [croatia, rio]

export const seasonOf = (course: string) => seasons.find((season) => season.courses.includes(course))

/** Puts the name of Kat where the texts leave room for it. */
export const named = (season: Season, kat: string): Season =>
  JSON.parse(JSON.stringify(season), (_, value) => (typeof value === 'string' ? value.replaceAll('{kat}', kat) : value))

export const inLanguage = (text: Localized, language: string) => text[language as keyof Localized] ?? ''

/** A step that was renamed or removed sends the person back to the beginning. */
export const positionOf = (episode: Episode, step: string | undefined) =>
  Math.max(0, episode.steps.findIndex((s) => s.id === step))

export const isSolved = (choice: Choice, picked: number[]) => picked.some((i) => choice.options[i]?.right)

/** What the first try is worth for the cards: good or wrong. */
export const gradeOf = (choice: Choice, firstPick: number): Grade => (choice.options[firstPick]?.right ? 3 : 1)

/** What the characters do at each moment. Without a step, the episode is over. */
export function cueOf(step: Step | undefined, picked: number[], isFirst: boolean, text = ''): Cue {
  const id = `${step?.id} ${picked.length}`
  if (!step) return { id, state: 'high_five', rest: 'idle' }
  if (step.interaction) return { id, state: step.interaction }
  switch (step.type) {
    case 'narration':
      return isFirst ? { id, state: 'greeting', rest: 'idle' } : { id, state: 'idle' }
    case 'note':
      return { id, state: 'explaining' }
    case 'line': {
      const state = step.speaker === 'julian' ? 'julian_talking' : 'conversation'
      const ms = sayingMs(clipOf(julianAndKat, state), text)
      return { id, state, ms, rest: step.speaker === 'julian' ? 'kat_listening' : 'idle' }
    }
    case 'choice':
      if (isSolved(step, picked)) return { id, state: 'high_five', rest: 'idle' }
      if (picked.length > 0) return { id, state: 'encouragement', rest: 'thinking' }
      return { id, state: 'thinking' }
  }
}

/** The cards with these fronts, in this order. Missing ones are left out. */
export const cardsNamed = (cards: Card[], fronts: string[] = []) =>
  fronts.flatMap((front) => cards.find((card) => card.front === front) ?? [])
