import type { Season } from '../types'
import { onTheWayToTheMatch } from './buenos-aires-01'
import { byColectivo } from './buenos-aires-02'
import { atSanTelmo } from './buenos-aires-03'

/** Julian learns Argentine Spanish with Facundo, a Boca fan he met on the way to a match. */
export const buenosAires: Season = {
  id: 'buenos-aires',
  title: { 'pt-BR': 'Julian e Facundo em Buenos Aires' },
  courses: ['pt-es'],
  episodes: [onTheWayToTheMatch, byColectivo, atSanTelmo],
}
