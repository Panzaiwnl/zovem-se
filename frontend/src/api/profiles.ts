import type { CharacterId } from '../features/characters/characters'
import type { About } from '../features/profile/about'
import type { AvatarColor } from '../features/profile/profile'
import { request } from './client'
import type { ReportReason } from './feed'

/** A person as everyone with an account sees them. */
export interface PublicProfile extends About {
  id: string
  username: string
  display_name: string
  avatar: CharacterId | ''
  avatar_color: AvatarColor | ''
  /** Only friends get it. */
  avatar_photo: string | null
  course_code: string
  /** The month of the account, such as 2026-12. */
  since: string
  /** What the person is to who looks. "sent" and "received" are friend requests. */
  relation: 'self' | 'none' | 'friends' | 'sent' | 'received'
  streak: number
  best_streak: number
  xp: number
  total_answers: number
  known_cards: number
}

export const fetchProfile = (username: string) => request<PublicProfile>('GET', `/profiles/${encodeURIComponent(username)}`)

export const reportProfile = (username: string, reason: ReportReason) =>
  request<void>('POST', `/profiles/${encodeURIComponent(username)}/report`, { reason })
