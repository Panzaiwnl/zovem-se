import julianCover from '../../assets/headers/cover-julian.webp'
import duoCover from '../../assets/headers/cover-julian-kat.webp'
import katCover from '../../assets/headers/cover-kat.webp'
import julianHeader from '../../assets/headers/header-julian.webp'
import duoHeader from '../../assets/headers/header-julian-kat.webp'
import katHeader from '../../assets/headers/header-kat.webp'
import type { CharacterId } from './characters'

/** Wide drawings, with whoever it is on the right and room for words on the left. */
export const headers: Partial<Record<CharacterId | 'duo', string>> = {
  julian: julianHeader,
  kat: katHeader,
  duo: duoHeader,
}

/** Tall drawings, each in their own city. */
export const covers: Partial<Record<CharacterId | 'duo', string>> = {
  julian: julianCover,
  kat: katCover,
  duo: duoCover,
}
