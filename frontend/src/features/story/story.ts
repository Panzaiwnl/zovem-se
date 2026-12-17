import type { Card } from '../../api/decks'
import type { Grade } from '../../api/study'
import type { CharacterId } from '../characters/characters'
import { type Cast, clipOf, type Cue, sayingMs } from '../characters/interactions'
import { buenosAires } from './content/buenos-aires'
import { croatia } from './content/croatia'
import { japan } from './content/japan'
import { kimikoPt } from './content/kimiko-pt'
import { kyoto } from './content/kyoto'
import { london } from './content/london'
import { rio } from './content/rio'
import { torino } from './content/torino'
import type { EpisodeProgress } from './progress'
import type { Choice, Episode, Localized, Season, Step } from './types'

export const seasons: Season[] = [croatia, rio, torino, buenosAires, london, japan, kyoto, kimikoPt]

export const seasonOf = (course: string) => seasons.find((season) => season.courses.includes(course))

export const inLanguage = (text: Localized, language: string) => text[language as keyof Localized] ?? ''

/** The steps that whoever studies this course goes through. Swearing only for who asked to see it. */
export const stepsFor = (episode: Episode, course: string, profanity = false) =>
  episode.steps.filter((step) => (!step.courses || step.courses.includes(course)) && (profanity || !step.profanity))

/** A step that was renamed or removed sends the person back to the beginning. */
export const positionOf = (steps: Step[], step: string | undefined) =>
  Math.max(0, steps.findIndex((s) => s.id === step))

/** Where progress is kept. Seasons with one course keep the key they always had. */
export const progressKey = (season: Season, course: string, episode: Pick<Episode, 'id'>) =>
  season.progressByCourse ? `${course}/${episode.id}` : episode.id

/**
 * An episode opens once the one before it is over, so they go in order.
 * One already begun stays open, so new episodes put before it do not lock it
 * again.
 */
export function isLocked(season: Season, course: string, episode: Episode, progress: Record<string, EpisodeProgress>) {
  const own = progress[progressKey(season, course, episode)]
  if (own?.step || own?.finished) return false
  const before = season.episodes[season.episodes.indexOf(episode) - 1]
  return Boolean(before && !progress[progressKey(season, course, before)]?.finished)
}

/** The first episode that is open and not over: the one to watch now. */
export function episodeToWatch(season: Season, course: string, progress: Record<string, EpisodeProgress>) {
  return season.episodes.find((e) => !isLocked(season, course, e, progress) && !progress[progressKey(season, course, e)]?.finished)
}

/** The episode of a deck, to be seen before its cards: open, and not seen or skipped yet. */
export function storyFirst(season: Season | undefined, course: string, situation: string | undefined, progress: Record<string, EpisodeProgress>) {
  const episode = season?.episodes.find((e) => e.situation === situation)
  if (!season || !episode || isLocked(season, course, episode, progress)) return undefined
  const own = progress[progressKey(season, course, episode)]
  return own?.finished || own?.skipped ? undefined : episode
}

/** Letters, spaces and nothing else, to find a phrase inside a text. */
export const wordsOf = (text: string) =>
  ` ${text
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()} `

/** Japanese writes its words together, so its phrases are found anywhere in the text. */
const unspaced = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u

/** Whether the phrase is said, whole, in the text. */
export function says(text: string, phrase: string) {
  const wanted = wordsOf(phrase)
  if (wanted.trim() === '') return false
  if (unspaced.test(wanted)) return wordsOf(text).replace(/ /g, '').includes(wanted.replace(/ /g, ''))
  return wordsOf(text).includes(wanted)
}

/** The first step where a card is said, to see it in the story. */
export function sceneOf(season: Season | undefined, course: string, situation: string | undefined, front: string, language: string) {
  const episode = season?.episodes.find((e) => e.situation === situation)
  const step = episode && stepsFor(episode, course).find((s) => (s.type === 'line' || s.type === 'choice') && says(inLanguage(s.text, language), front))
  return episode && step ? { episode, step } : undefined
}

/** The episode after this one, if there is one. */
export const nextEpisode = (season: Season, episode: Episode) =>
  season.episodes[season.episodes.findIndex((e) => e.id === episode.id) + 1]

export const isSolved = (choice: Choice, picked: number[]) => picked.some((i) => choice.options[i]?.right)

/** What the first try is worth for the cards: good or wrong. */
export const gradeOf = (choice: Choice, firstPick: number): Grade => (choice.options[firstPick]?.right ? 3 : 1)

/** What the characters do at each moment. Without a step, the episode is over. */
export function cueOf(cast: Cast, step: Step | undefined, picked: number[], isFirst: boolean, text = ''): Cue {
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
      const ms = sayingMs(clipOf(cast, state), text)
      return { id, state, ms, rest: step.speaker === 'julian' ? 'kat_listening' : 'idle' }
    }
    case 'choice':
      if (isSolved(step, picked)) return { id, state: 'high_five', rest: 'idle' }
      if (picked.length > 0) return { id, state: 'encouragement', rest: 'thinking' }
      return { id, state: 'thinking' }
  }
}

/** Who says the card of a question: whoever just talked or, when it is the answer, the other one. */
export function whoSays(cast: Cast, choice: Choice, front: string, language: string): CharacterId {
  if (inLanguage(choice.text, language).includes(front)) return choice.speaker
  return (Object.keys(cast.speaking) as CharacterId[]).find((who) => who !== choice.speaker) ?? choice.speaker
}

/** The cards with these fronts, in this order. Missing ones are left out. */
export const cardsNamed = (cards: Card[], fronts: string[] = []) =>
  fronts.flatMap((front) => cards.find((card) => card.front === front) ?? [])
