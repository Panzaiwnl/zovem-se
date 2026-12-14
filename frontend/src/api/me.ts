import { ApiError, request } from './client'

export type Theme = 'system' | 'light' | 'dark'

export interface Settings {
  course_code: string
  new_per_day: number
  show_profanity: boolean
  auto_speak: boolean
  speech_rate: number
  theme: Theme
}

export interface Me {
  id: string
  email: string
  settings: Settings
  /** There is a page only for this account. */
  letter?: boolean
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
export const signup = (c: Credentials & { course: string }) => request<Me>('POST', '/auth/signup', c)
export const logout = () => request<void>('POST', '/auth/logout')
export const patchSettings = (changes: Partial<Settings>) => request<Settings>('PATCH', '/me/settings', changes)
