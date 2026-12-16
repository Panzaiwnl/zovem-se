import type { Season } from '../types'
import { onTheWayToTheMatch } from './buenos-aires-01'
import { byColectivo } from './buenos-aires-02'
import { atSanTelmo } from './buenos-aires-03'
import { nightOut } from './buenos-aires-balada'
import { atTheBar } from './buenos-aires-bar'
import { basics } from './buenos-aires-basicos'
import { food } from './buenos-aires-comida'
import { greetings } from './buenos-aires-cumprimentos'
import { emergency } from './buenos-aires-emergencia'
import { slang } from './buenos-aires-girias'
import { atTheHotel } from './buenos-aires-hospedagem'
import { numbers } from './buenos-aires-numeros'
import { flirting } from './buenos-aires-paquera'
import { health } from './buenos-aires-saude'
import { sounds } from './buenos-aires-sons'
import { atWork } from './buenos-aires-trabalho'
import { messages } from './buenos-aires-whatsapp'
import { badDay } from './buenos-aires-xingamentos'

/**
 * Julian's month in Buenos Aires with Facundo, a Boca fan he met in La Boca
 * on the way to a match. One episode for each deck, in the order of the path.
 * The first three episodes written keep their ids, so whoever saw them keeps
 * the progress.
 */
export const buenosAires: Season = {
  id: 'buenos-aires',
  title: { 'pt-BR': 'Julian e Facundo em Buenos Aires' },
  courses: ['pt-es'],
  episodes: [
    sounds,
    greetings,
    basics,
    slang,
    atTheBar,
    food,
    messages,
    onTheWayToTheMatch,
    nightOut,
    flirting,
    badDay,
    byColectivo,
    atSanTelmo,
    health,
    atTheHotel,
    emergency,
    atWork,
    numbers,
  ],
}
