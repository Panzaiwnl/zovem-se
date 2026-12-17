import type { Season } from '../types'
import { aCuppaInLondon } from './london-01'
import { mindTheGap } from './london-02'
import { atThePub } from './london-03'
import { nightOut } from './london-balada'
import { basics } from './london-basicos'
import { food } from './london-comida'
import { shopping } from './london-compras'
import { nicked } from './london-emergencia'
import { football } from './london-futebol'
import { slang } from './london-girias'
import { newHostel } from './london-hospedagem'
import { theTrip } from './london-numeros'
import { askingOut } from './london-paquera'
import { poorly } from './london-saude'
import { sounds } from './london-sons'
import { archiesWork } from './london-trabalho'
import { texting } from './london-whatsapp'
import { queueJumper } from './london-xingamentos'

/**
 * Julian learns British English with Archie, a very polite Londoner he met
 * near Big Ben. One episode for each deck, in the order of the path. The
 * first three episodes written keep their ids, so whoever saw them keeps the
 * progress.
 */
export const london: Season = {
  id: 'london',
  title: { 'pt-BR': 'Julian e Archie em Londres' },
  courses: ['pt-en'],
  episodes: [
    sounds,
    aCuppaInLondon,
    basics,
    slang,
    atThePub,
    food,
    texting,
    football,
    nightOut,
    askingOut,
    queueJumper,
    mindTheGap,
    shopping,
    poorly,
    newHostel,
    nicked,
    archiesWork,
    theTrip,
  ],
}
