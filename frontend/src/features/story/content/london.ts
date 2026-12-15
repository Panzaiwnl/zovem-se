import type { Season } from '../types'
import { aCuppaInLondon } from './london-01'
import { mindTheGap } from './london-02'
import { atThePub } from './london-03'

/** Julian learns British English with Archie, a very polite Londoner he met near Big Ben. */
export const london: Season = {
  id: 'london',
  title: { 'pt-BR': 'Julian e Archie em Londres' },
  courses: ['pt-en'],
  episodes: [aCuppaInLondon, mindTheGap, atThePub],
}
