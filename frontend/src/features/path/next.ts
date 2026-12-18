import type { Deck } from '../../api/decks'
import { episodeToWatch, progressKey } from '../story/story'
import type { EpisodeProgress } from '../story/progress'
import type { Episode, Season } from '../story/types'

export type NextStep =
  | { kind: 'review'; count: number }
  | { kind: 'episode'; episode: Episode }
  | { kind: 'deck'; deck: Deck }
  | { kind: 'done' }

/**
 * Whether the lesson of a deck is behind: its exercises were done, or (from
 * before there were lessons) every card of it was already studied.
 */
export const lessonOver = (deck: Deck) => deck.lesson_done || deck.seen_count >= deck.card_count

/** Where the person is on the path: the first deck whose lesson is still ahead, or -1. */
export const currentStop = (decks: Deck[]) => decks.findIndex((deck) => !lessonOver(deck))

/**
 * The one thing to do now: reviews first, then the episode that comes next
 * (once its deck is reached on the path), then the exercises of the deck
 * where the person is. An episode skipped on purpose waits for the exercises.
 */
export function nextStep(
  decks: Deck[],
  season: Season | undefined,
  course: string,
  progress: Record<string, EpisodeProgress>,
  due: number,
): NextStep {
  if (due > 0) return { kind: 'review', count: due }
  const here = currentStop(decks)
  const episode = season && episodeToWatch(season, course, progress)
  const at = episode ? decks.findIndex((deck) => deck.situation === episode.situation) : -1
  const reached = episode && at !== -1 && (here === -1 || at <= here)
  const skipped = season && episode && progress[progressKey(season, course, episode)]?.skipped
  if (reached && !skipped) return { kind: 'episode', episode }
  if (here !== -1) return { kind: 'deck', deck: decks[here] }
  if (reached) return { kind: 'episode', episode }
  return { kind: 'done' }
}
