import type { Deck } from '../../api/decks'

/**
 * Whether the lesson of a deck is behind: its exercises were done, or (from
 * before there were lessons) every card of it was already studied.
 */
export const lessonOver = (deck: Deck) => deck.lesson_done || deck.seen_count >= deck.card_count

/** Where the person is on the path: the first deck whose lesson is still ahead, or -1. */
export const currentStop = (decks: Deck[]) => decks.findIndex((deck) => !lessonOver(deck))
