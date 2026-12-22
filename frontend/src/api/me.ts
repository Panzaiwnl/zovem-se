import type { CharacterId } from '../features/characters/characters'
import type { About } from '../features/profile/about'
import type { AvatarColor, Reason } from '../features/profile/profile'
import { ApiError, request } from './client'

export type Theme = 'system' | 'light' | 'dark'

export interface Settings extends About {
  course_code: string
  new_per_day: number
  show_profanity: boolean
  auto_speak: boolean
  speech_rate: number
  theme: Theme
  /** The profile. Empty means not chosen yet. */
  display_name: string
  avatar: CharacterId | ''
  avatar_color: AvatarColor | ''
  reason: Reason | ''
  /** Answers a day. Null until chosen. */
  daily_goal: number | null
  /** Changes with each photo. Null without one. */
  avatar_photo: string | null
  /** Unique public handle (a-z, 0-9, _). Null until chosen. */
  username: string | null
  /** Last time the handle changed; next change waits 30 days. */
  username_changed_at: string | null
  /** Said yes to who sees what is published in the feed, and to the minimum age. */
  feed_accepted: boolean
}

export interface Me {
  id: string
  email: string
  settings: Settings
  /** There is a page only for this account. */
  letter?: boolean
  /** Decides what happens to reported posts. */
  moderator?: boolean
}

export interface Credentials {
  email: string
  password: string
}

/** Returns null when nobody is logged in. */
export async function fetchMe(): Promise<Me | null> {
  try {
    return await request<Me>('GET', '/me')
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null
    throw err
  }
}

export const login = (c: Credentials) => request<Me>('POST', '/auth/login', c)
export const signup = (c: Credentials & { course: string; username?: string }) => request<Me>('POST', '/auth/signup', c)
export const logout = () => request<void>('POST', '/auth/logout')
export const patchSettings = (changes: Partial<Settings>) => request<Settings>('PATCH', '/me/settings', changes)
/** Both answer with the settings, where the new photo shows. */
export const savePhoto = (photo: Blob) => request<Settings>('PUT', '/me/photo', photo)
export const removePhoto = () => request<Settings>('DELETE', '/me/photo')
export const saveUsername = (username: string) => request<Settings>('PUT', '/me/username', { username })
