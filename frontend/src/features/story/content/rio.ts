import type { Season } from '../types'
import { firstDay } from './rio-01'

/** The trip the other way around: here Kat is the one who learns. */
export const rio: Season = {
  id: 'rio',
  title: { hr: '{kat} i Julian u Riju' },
  courses: ['hr-pt'],
  episodes: [firstDay],
}
