import type { Season } from '../types'
import { firstDay } from './rio-01'
import { busToTheBeach } from './rio-02'
import { atTheBeachBar } from './rio-03'

/** The trip the other way around: here Kat is the one who learns. */
export const rio: Season = {
  id: 'rio',
  title: { hr: 'Kat i Julian u Riju' },
  courses: ['hr-pt'],
  episodes: [firstDay, busToTheBeach, atTheBeachBar],
}
