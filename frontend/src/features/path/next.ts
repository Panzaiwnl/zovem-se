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
 * The one thing to do now: reviews first, then the episode that comes next
 * (once its deck is reached on the path), then the new cards of the deck
 * where the person is. An episode skipped on purpose waits for the new cards.
 */
export function nextStep(
  decks: Deck[],
  season: Season | undefined,
  course: string,
  progress: Record<string, EpisodeProgress>,
  due: number,
): NextStep {
  if (due > 0) return { kind: 'review', count: due }
  const here = decks.findIndex((deck) => deck.seen_count < deck.card_count)
  const episode = season && episodeToWatch(season, course, progress)
  const at = episode ? decks.findIndex((deck) => deck.situation === episode.situation) : -1
  const reached = episode && at !== -1 && (here === -1 || at <= here)
  const skipped = season && episode && progress[progressKey(season, course, episode)]?.skipped
  if (reached && !skipped) return { kind: 'episode', episode }
  if (here !== -1) return { kind: 'deck', deck: decks[here] }
  if (reached) return { kind: 'episode', episode }
  return { kind: 'done' }
}
