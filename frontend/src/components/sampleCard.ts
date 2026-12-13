import type { FlashCardData } from './FlashCard'

/** Shown before there is a study session, to present what a card looks like. */
export const sampleCard: FlashCardData = {
  front: 'Kak si, brate?',
  lang: 'hr',
  pronunciation: 'Kák si, bráte',
  translation: 'Como você está, irmão?',
  streetEquivalent: 'Como cê tá, mano?',
  tags: [
    { label: 'Gíria, entre amigos', tone: 'street' },
    { label: 'Mais comum em Zagreb', tone: 'region' },
  ],
}
