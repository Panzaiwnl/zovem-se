import type { Card } from '../../api/decks'
import type { Grade } from '../../api/study'
import type { CharacterState } from '../characters/characters'
import { croatia } from './content/croatia'
import type { Choice, Episode, Localized, Season, Step } from './types'

export const seasons: Season[] = [croatia]

export const seasonOf = (course: string) => seasons.find((season) => season.courses.includes(course))

export const inLanguage = (text: Localized, language: string) => text[language as keyof Localized] ?? ''

/** A step that was renamed or removed sends the person back to the beginning. */
export const positionOf = (episode: Episode, step: string | undefined) =>
  Math.max(0, episode.steps.findIndex((s) => s.id === step))

export const isSolved = (choice: Choice, picked: number[]) => picked.some((i) => choice.options[i]?.right)

/** What the first try is worth for the cards: good or wrong. */
export const gradeOf = (choice: Choice, firstPick: number): Grade => (choice.options[firstPick]?.right ? 3 : 1)

export interface Scene {
  /** Set when both are in the same drawing. */
  together?: CharacterState
  julian: CharacterState
  kat: CharacterState
  speaker?: 'julian' | 'kat'
}

/** How the two look at each moment. Whoever is not talking listens. */
export function sceneOf(step: Step, picked: number[]): Scene {
  switch (step.type) {
    case 'narration':
    case 'note':
      return { julian: 'idle', kat: 'idle' }
    case 'line':
      return {
        speaker: step.speaker,
        julian: step.speaker === 'julian' ? step.state : 'listening',
        kat: step.speaker === 'kat' ? step.state : 'listening',
      }
    case 'choice':
      if (isSolved(step, picked)) return { together: 'high_five', julian: 'correct', kat: 'correct' }
      if (picked.length > 0) return { julian: 'incorrect', kat: 'incorrect' }
      return { julian: 'thinking', kat: 'thinking' }
  }
}

/** The cards with these fronts, in this order. Missing ones are left out. */
export const cardsNamed = (cards: Card[], fronts: string[] = []) =>
  fronts.flatMap((front) => cards.find((card) => card.front === front) ?? [])
