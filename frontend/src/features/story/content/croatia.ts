import type { Season } from '../types'
import { firstMeeting } from './croatia-01'
import { byTram } from './croatia-02'
import { atTheMarket } from './croatia-03'
import { atTheBar } from './croatia-bar'
import { nightOut } from './croatia-balada'
import { questions } from './croatia-basicos'
import { food } from './croatia-comida'
import { emergency } from './croatia-emergencia'
import { football } from './croatia-futebol'
import { slang } from './croatia-girias'
import { atTheHotel } from './croatia-hospedagem'
import { letters } from './croatia-letras'
import { numbers } from './croatia-numeros'
import { flirting } from './croatia-paquera'
import { health } from './croatia-saude'
import { atWork } from './croatia-trabalho'
import { messages } from './croatia-whatsapp'
import { badDay } from './croatia-xingamentos'

/** One episode for each deck, in the order of the path. */
export const croatia: Season = {
  id: 'croatia',
  title: { 'pt-BR': 'Julian e Kat em Zagreb' },
  courses: ['pt-hr'],
  episodes: [
    letters,
    firstMeeting,
    questions,
    slang,
    atTheBar,
    food,
    messages,
    football,
    nightOut,
    flirting,
    badDay,
    byTram,
    atTheMarket,
    health,
    atTheHotel,
    emergency,
    atWork,
    numbers,
  ],
}
