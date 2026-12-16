import type { Season } from '../types'
import { basics } from './kimiko-basicos'
import { food } from './kimiko-comida'
import { greetings } from './kimiko-cumprimentos'
import { numbers } from './kimiko-numeros'
import { sounds } from './kimiko-sons'
import { transport } from './kimiko-transporte'

/**
 * Kimiko learns the Portuguese of Rio with Julian in Tokyo, before her first
 * trip to Brazil. One episode for each deck, in the order of the path.
 */
export const kimikoPt: Season = {
  id: 'kimiko-pt',
  title: { ja: 'キミコ、リオへ行く' },
  courses: ['ja-pt'],
  episodes: [sounds, greetings, basics, transport, food, numbers],
}
