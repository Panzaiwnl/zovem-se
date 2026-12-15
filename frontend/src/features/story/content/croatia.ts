import type { Season } from '../types'
import { firstMeeting } from './croatia-01'
import { byTram } from './croatia-02'
import { atTheMarket } from './croatia-03'

export const croatia: Season = {
  id: 'croatia',
  title: { 'pt-BR': 'Julian e Kat em Zagreb' },
  courses: ['pt-hr'],
  episodes: [firstMeeting, byTram, atTheMarket],
}
