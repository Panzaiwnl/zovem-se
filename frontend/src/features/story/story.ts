import type { Card, Deck } from '../../api/decks'
import type { CharacterId } from '../characters/characters'
import type { Cast, InteractionState } from '../characters/interactions'
import { type Pose, poseFor } from '../characters/poses'
import { currentStop } from '../path/stop'
import { buenosAires } from './content/buenos-aires'
import { croatia } from './content/croatia'
import { japan } from './content/japan'
import { kimikoPt } from './content/kimiko-pt'
import { kyoto } from './content/kyoto'
import { london } from './content/london'
import { marseille } from './content/marseille'
import { rio } from './content/rio'
import { torino } from './content/torino'
import type { EpisodeProgress } from './progress'
import type { Build, Choice, Episode, Localized, Season, Step } from './types'

export const seasons: Season[] = [croatia, rio, torino, buenosAires, london, japan, kyoto, kimikoPt, marseille]

export const seasonOf = (course: string) => seasons.find((season) => season.courses.includes(course))

export const inLanguage = (text: Localized, language: string) => text[language as keyof Localized] ?? ''

/** The steps that whoever studies this course goes through. Swearing only for who asked to see it. */
export const stepsFor = (episode: Episode, course: string, profanity = false) =>
  episode.steps.filter((step) => (!step.courses || step.courses.includes(course)) && (profanity || !step.profanity))

/** A step that was renamed or removed sends the person back to the beginning. */
export const positionOf = (steps: { id: string }[], step: string | undefined) =>
  Math.max(0, steps.findIndex((s) => s.id === step))

/** Where progress is kept. Seasons with one course keep the key they always had. */
export const progressKey = (season: Season, course: string, episode: Pick<Episode, 'id'>) =>
  season.progressByCourse ? `${course}/${episode.id}` : episode.id

/** Whether the path already got to the deck of this episode. */
function isReached(episode: Episode, decks: Deck[]) {
  const official = decks.filter((deck) => deck.official !== false)
  const here = currentStop(official)
  const at = official.findIndex((deck) => deck.situation === episode.situation)
  return at !== -1 && (here === -1 || at <= here)
}

/**
 * An episode opens once the path gets to its deck, or the episode before it is
 * over. One already begun stays open. So new episodes put before the place
 * where the person is never lock what comes next.
 */
export function isLocked(season: Season, course: string, episode: Episode, progress: Record<string, EpisodeProgress>, decks: Deck[] = []) {
  const own = progress[progressKey(season, course, episode)]
  if (own?.step || own?.finished || isReached(episode, decks)) return false
  const before = season.episodes[season.episodes.indexOf(episode) - 1]
  return Boolean(before && !progress[progressKey(season, course, before)]?.finished)
}

/** The episode to watch now: the one of the deck where the person is or, if it is over, the first open one not seen. */
export function episodeToWatch(season: Season, course: string, progress: Record<string, EpisodeProgress>, decks: Deck[] = []) {
  const official = decks.filter((deck) => deck.official !== false)
  const here = official[currentStop(official)]
  const ahead = season.episodes.filter((e) => !isLocked(season, course, e, progress, decks) && !progress[progressKey(season, course, e)]?.finished)
  return ahead.find((e) => e.situation === here?.situation) ?? ahead[0]
}

/** The episode of a deck, to be seen before its cards: open, and not seen or skipped yet. */
export function storyFirst(season: Season | undefined, course: string, situation: string | undefined, progress: Record<string, EpisodeProgress>, decks: Deck[] = []) {
  const episode = season?.episodes.find((e) => e.situation === situation)
  if (!season || !episode || isLocked(season, course, episode, progress, decks)) return undefined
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
export function sceneOf(
  season: Season | undefined,
  course: string,
  situation: string | undefined,
  front: string,
  language: string,
  profanity = false,
) {
  const episode = season?.episodes.find((e) => e.situation === situation)
  const step = episode && stepsFor(episode, course, profanity).find((s) => (s.type === 'line' || s.type === 'choice') && says(inLanguage(s.text, language), front))
  return episode && step ? { episode, step } : undefined
}

/** The episode after this one, if there is one. */
export const nextEpisode = (season: Season, episode: Episode) =>
  season.episodes[season.episodes.findIndex((e) => e.id === episode.id) + 1]

/** In a line to put together, each try is a 1, when it is right, or a 0. */
export const isSolved = (step: Choice | Build, picked: number[]) =>
  step.type === 'build' ? picked.includes(1) : picked.some((i) => step.options[i]?.right)

const doing: Partial<Record<InteractionState, Pose>> = { coffee: 'beber', learning: 'estudar', thinking: 'duvida' }

/** The two of a cast, from left to right, with what each one does. */
export function castPoses(cast: Cast, left: Pose, right: Pose): [CharacterId, Pose][] {
  const [first, second] = Object.keys(cast.speaking) as CharacterId[]
  return [[first, left], [second, right]]
}

/** Who is in the story, from left to right, and what each one does now. Without a step, the episode is over. */
export function posesOf(cast: Cast, step: Step | Build | undefined, picked: number[], situation: string): [CharacterId, Pose][] {
  const [left, right] = Object.keys(cast.speaking) as CharacterId[]
  const both = (pose: Pose): [CharacterId, Pose][] => [[left, pose], [right, pose]]
  if (!step) return both('comemoracao')
  if (step.type === 'narration') return both(step.interaction === 'greeting' ? 'falar' : poseFor(situation))
  // Who lives there explains it.
  if (step.type === 'note') return [[left, 'ouvindo'], [right, 'falar']]
  const each = (speaker: Pose, other: Pose): [CharacterId, Pose][] => [left, right].map((who) => [who, who === step.speaker ? speaker : other])
  if (step.type === 'line') return each(doing[step.interaction ?? 'idle'] ?? 'falar', 'ouvindo')
  if (isSolved(step, picked)) return both('acerto')
  if (picked.length > 0) return each('incentivo', 'duvida')
  // Who has to say something thinks of it.
  return step.type === 'build' ? each('duvida', 'ouvindo') : each('falar', 'duvida')
}

/** Who says the card of a question: whoever just talked or, when it is the answer, the other one. */
export function whoSays(cast: Cast, choice: Choice, front: string, language: string): CharacterId {
  if (inLanguage(choice.text, language).includes(front)) return choice.speaker
  return (Object.keys(cast.speaking) as CharacterId[]).find((who) => who !== choice.speaker) ?? choice.speaker
}

/** The cards with these fronts, in this order. Missing ones are left out. */
export const cardsNamed = (cards: Card[], fronts: string[] = []) =>
  fronts.flatMap((front) => cards.find((card) => card.front === front) ?? [])

/** One line said in an episode and the reply that comes right after it. */
export interface DialoguePair {
  prompt: string
  promptTranslation: string
  reply: string
}

/** Consecutive two-speaker lines said in the target language, for reply exercises. */
export function dialoguesOf(
  episodes: Episode[],
  course: string,
  targetLanguage: string,
  baseLanguage: string,
  profanity = false,
): DialoguePair[] {
  const out: DialoguePair[] = []
  for (const episode of episodes) {
    const forCourse = episode.steps.filter((step) => !step.courses || step.courses.includes(course))
    for (let i = 1; i < forCourse.length; i++) {
      const prev = forCourse[i - 1]
      const curr = forCourse[i]
      if (!profanity && (prev.profanity || curr.profanity)) continue
      if (prev.type !== 'line' || curr.type !== 'line' || prev.speaker === curr.speaker) continue
      if (prev.spoken === baseLanguage || curr.spoken === baseLanguage) continue
      const prompt = inLanguage(prev.text, targetLanguage).trim()
      const promptTranslation = inLanguage(prev.text, baseLanguage).trim()
      const reply = inLanguage(curr.text, targetLanguage).trim()
      if (prompt && promptTranslation && reply) out.push({ prompt, promptTranslation, reply })
    }
  }
  return out
}
