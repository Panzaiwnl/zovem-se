import type { Season } from '../types'
import { numbers } from './kyoto-brojevi'
import { hiragana } from './kyoto-hiragana'
import { food } from './kyoto-hrana'
import { katakana } from './kyoto-katakana'
import { basics } from './kyoto-osnove'
import { greetings } from './kyoto-pozdravi'
import { transport } from './kyoto-prijevoz'

/**
 * Kat learns Japanese in Kyoto with Kimiko, a friend of Julian. Julian is not
 * in this season. One episode for each deck, in the order of the path: first
 * the two alphabets, then the basics.
 */
export const kyoto: Season = {
  id: 'kyoto',
  title: { hr: 'Kat i Kimiko u Kyotu' },
  courses: ['hr-ja'],
  episodes: [hiragana, katakana, greetings, basics, transport, food, numbers],
}
