import type { Season } from '../types'
import { basics } from './japan-basicos'
import { food } from './japan-comida'
import { greetings } from './japan-cumprimentos'
import { hiragana } from './japan-hiragana'
import { katakana } from './japan-katakana'
import { numbers } from './japan-numeros'
import { transport } from './japan-transporte'

/**
 * Julian learns Japanese with Kimiko, a young woman from Kyoto who is always
 * with her little fox. They meet in Tokyo. One episode for each deck, in the
 * order of the path: first the two alphabets, then the basics.
 */
export const japan: Season = {
  id: 'japao',
  title: { 'pt-BR': 'Julian e Kimiko no Japão' },
  courses: ['pt-ja'],
  episodes: [hiragana, katakana, greetings, basics, transport, food, numbers],
}
