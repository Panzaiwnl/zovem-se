import julianCover from '../../assets/headers/cover-julian.webp'
import julianKatCover from '../../assets/headers/cover-julian-kat.webp'
import archie from '../../assets/headers/header-archie.webp'
import facundo from '../../assets/headers/header-facundo.webp'
import julianArchie from '../../assets/headers/header-julian-archie.webp'
import julianFacundo from '../../assets/headers/header-julian-facundo.webp'
import julianKat from '../../assets/headers/header-julian-kat.webp'
import julianKimiko from '../../assets/headers/header-julian-kimiko.webp'
import julianMaggie from '../../assets/headers/header-julian-maggie.webp'
import julian from '../../assets/headers/header-julian.webp'
import julianRemy from '../../assets/headers/header-julian-remy.webp'
import katKimiko from '../../assets/headers/header-kat-kimiko.webp'
import kat from '../../assets/headers/header-kat.webp'
import kimiko from '../../assets/headers/header-kimiko.webp'
import maggie from '../../assets/headers/header-maggie.webp'
import remy from '../../assets/headers/header-remy.webp'
import { type CharacterId, speakerOf } from './characters'

/** A wide drawing, with whoever it is on the right and room for words on the left. */
export interface Header {
  image: string
  /** The colors of its left edge, from top to bottom, which go on under the words. */
  background: string
}

const header = (image: string, top: string, bottom: string): Header => ({ image, background: `linear-gradient(${top}, ${bottom})` })

export const headers: Record<CharacterId, Header> = {
  julian: header(julian, '#003f4b', '#00505c'),
  kat: header(kat, '#5b0b20', '#8b1a30'),
  maggie: header(maggie, '#001e16', '#023024'),
  facundo: header(facundo, '#001b49', '#03265a'),
  archie: header(archie, '#04163f', '#0f2356'),
  kimiko: header(kimiko, '#2d0720', '#410a26'),
  remy: header(remy, '#003c4c', '#003f53'),
}

const withJulian: Record<Exclude<CharacterId, 'julian'>, Header> = {
  kat: header(julianKat, '#004e5f', '#00616e'),
  maggie: header(julianMaggie, '#00231c', '#07372c'),
  facundo: header(julianFacundo, '#031b4d', '#092e6a'),
  archie: header(julianArchie, '#061734', '#163057'),
  kimiko: header(julianKimiko, '#25051d', '#400f2a'),
  remy: header(julianRemy, '#002927', '#013131'),
}
const katAndKimiko = header(katKimiko, '#27041d', '#3e0924')

/** The code of a course is known before the rest of it, so the drawings never wait for the server. */
const languagesOf = (code: string) => {
  const [base, target] = code.split('-')
  return { base, target }
}

/** The two friends of a course: the one on the right comes from the language that is not Portuguese. */
export function duoHeaderOf(code: string): Header {
  const { base, target } = languagesOf(code)
  const friend = speakerOf(target === 'pt' ? base : target)
  if (friend === 'kimiko' && base === 'hr') return katAndKimiko
  return friend === 'julian' ? headers.julian : withJulian[friend]
}

/** A tall drawing in the city of the course, for the ones that have it. */
export function coverOf(code: string): string | undefined {
  const { base, target } = languagesOf(code)
  if (target === 'hr') return julianKatCover
  return target === 'pt' && base !== 'it' && base !== 'fr' ? julianCover : undefined
}
