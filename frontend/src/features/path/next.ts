import type { Deck } from '../../api/decks'
import { episodeToWatch, storyFirst } from '../story/story'
import type { EpisodeProgress } from '../story/progress'
import type { Episode, Season } from '../story/types'
import { currentStop } from './stop'

export type NextStep =
  | { kind: 'review'; count: number }
  | { kind: 'episode'; episode: Episode }
  | { kind: 'deck'; deck: Deck }
  | { kind: 'done' }

/**
 * The one thing to do now: the lesson of the deck where the person is, its
 * episode before its exercises. An episode skipped on purpose goes straight to
 * the exercises. Once every lesson is over come the reviews, and then the
 * episodes left behind.
 */
export function nextStep(
  decks: Deck[],
  season: Season | undefined,
  course: string,
  progress: Record<string, EpisodeProgress>,
  due: number,
): NextStep {
  const here = decks[currentStop(decks)]
  if (!here && due > 0) return { kind: 'review', count: due }
  const episode = here
    ? storyFirst(season, course, here.situation, progress, decks)
    : season && episodeToWatch(season, course, progress, decks)
  if (episode) return { kind: 'episode', episode }
  return here ? { kind: 'deck', deck: here } : { kind: 'done' }
}
