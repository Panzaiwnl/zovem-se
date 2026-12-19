import type { Season } from '../types'
import { firstMeeting } from './croatia-01'
import { byTram } from './croatia-02'
import { atTheMarket } from './croatia-03'
import { ordering } from './croatia-acusativo'
import { nightOut } from './croatia-balada'
import { atTheBar } from './croatia-bar'
import { questions } from './croatia-basicos'
import { food } from './croatia-comida'
import { openAirCinema } from './croatia-dativo'
import { emergency } from './croatia-emergencia'
import { football } from './croatia-futebol'
import { plans } from './croatia-futuro'
import { emptyKitchen } from './croatia-genitivo'
import { slang } from './croatia-girias'
import { atTheHotel } from './croatia-hospedagem'
import { tripToSamobor } from './croatia-instrumental'
import { letters } from './croatia-letras'
import { whereAreYou } from './croatia-lugar'
import { numbers } from './croatia-numeros'
import { flirting } from './croatia-paquera'
import { byTheLake } from './croatia-passado'
import { health } from './croatia-saude'
import { atWork } from './croatia-trabalho'
import { verbEndings } from './croatia-verbos'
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
    verbEndings,
    slang,
    atTheBar,
    ordering,
    food,
    messages,
    football,
    nightOut,
    flirting,
    openAirCinema,
    badDay,
    byTram,
    whereAreYou,
    atTheMarket,
    emptyKitchen,
    health,
    tripToSamobor,
    atTheHotel,
    emergency,
    byTheLake,
    atWork,
    plans,
    numbers,
  ],
}
