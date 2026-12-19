import type { Season } from '../types'
import { firstDay } from './rio-01'
import { busToTheBeach } from './rio-02'
import { atTheBeachBar } from './rio-03'
import { genders } from './rio-artigos'
import { whereAreYou } from './rio-contracoes'
import { plans } from './rio-futuro'
import { likingThings } from './rio-gostar'
import { yesterday } from './rio-passado'
import { toMeAndWithMe } from './rio-pronomes'
import { twoVerbsToBe } from './rio-ser-estar'
import { verbEndings } from './rio-verbos'

/** The trip the other way around: here Kat is the one who learns. */
export const rio: Season = {
  id: 'rio',
  title: { hr: 'Kat i Julian u Riju' },
  courses: ['hr-pt'],
  episodes: [
    firstDay,
    verbEndings,
    twoVerbsToBe,
    atTheBeachBar,
    genders,
    likingThings,
    busToTheBeach,
    whereAreYou,
    toMeAndWithMe,
    yesterday,
    plans,
  ],
}
