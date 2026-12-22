import type { Me } from '../../api/me'
import { type CharacterId, characters } from '../characters/characters'

/** The colors behind the face. Names, not values, go to the server. */
export const avatarColors = {
  green: '#007a70',
  blue: '#2f6fb5',
  purple: '#7a4fa3',
  red: '#b83246',
  orange: '#ff9a3c',
  yellow: '#f4c842',
} as const

export type AvatarColor = keyof typeof avatarColors

export const reasons = ['travel', 'family', 'love', 'work', 'curiosity'] as const

export type Reason = (typeof reasons)[number]

/** The public profile of a person. */
export const profileKey = (username: string) => ['account', 'profile', username] as const

export const personPath = (username: string) => `/pessoa/${encodeURIComponent(username)}`

const known = <T extends string>(options: readonly T[], value: string): T | undefined => options.find((option) => option === value)

/** What to show of a person. Until they choose a character, it is a figure without a face. */
export function profileOf(me: Me) {
  const { display_name, avatar, avatar_color, avatar_photo, reason } = me.settings
  return {
    name: display_name,
    avatar: known(Object.keys(characters) as CharacterId[], avatar),
    color: known(Object.keys(avatarColors) as AvatarColor[], avatar_color) ?? 'green',
    /** The address of the photo, which takes the place of the face. */
    photo: avatar_photo ? `/api/me/photo?v=${avatar_photo}` : undefined,
    reason: known(reasons, reason),
  }
}
