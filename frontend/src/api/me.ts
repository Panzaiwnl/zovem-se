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
  /** Only there while the email must be confirmed to write to others: "sent" once there is a code to type. */
  confirm_email?: 'needed' | 'sent'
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
/** What the login screen can offer. */
export const fetchAuthOptions = () => request<{ password_reset: boolean }>('GET', '/auth/options')
export const forgotPassword = (email: string) => request<void>('POST', '/auth/forgot', { email })
export const resetPassword = (c: { token: string; password: string }) => request<void>('POST', '/auth/reset', c)
export const changePassword = (c: { current: string; password: string }) => request<void>('PUT', '/me/password', c)
export const logoutOthers = () => request<void>('DELETE', '/me/sessions')
/** The three answer with the account, where what is left to confirm shows. */
export const sendEmailCode = () => request<Me>('POST', '/me/email/code')
export const confirmEmail = (code: string) => request<Me>('POST', '/me/email/confirm', { code })
/** Only while the email is not confirmed. */
export const correctEmail = (c: Credentials) => request<Me>('PUT', '/me/email', c)
export const logout = () => request<void>('POST', '/auth/logout')
export const patchSettings = (changes: Partial<Settings>) => request<Settings>('PATCH', '/me/settings', changes)
/** Both answer with the settings, where the new photo shows. */
export const savePhoto = (photo: Blob) => request<Settings>('PUT', '/me/photo', photo)
export const removePhoto = () => request<Settings>('DELETE', '/me/photo')
export const saveUsername = (username: string) => request<Settings>('PUT', '/me/username', { username })
