import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type Credentials, fetchMe, login, logout, type Me, patchSettings, removePhoto, savePhoto, saveUsername, type Settings, signup } from '../../api/me'
import { forgetLetter } from '../letter/opened'

const meKey = ['me']

export function useMe() {
  return useQuery({ queryKey: meKey, queryFn: fetchMe, staleTime: 5 * 60_000 })
}

/** Logs in, or signs up to study the given course. */
export function useEnter(mode: 'login' | 'signup', course: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (c: Credentials & { username?: string }) =>
      mode === 'login' ? login({ email: c.email, password: c.password }) : signup({ ...c, course }),
    onSuccess: (me) => {
      forgetLetter()
      // Drop any cached data from a previous account (e.g. after an expired session).
      client.removeQueries({ queryKey: ['account'] })
      client.setQueryData(meKey, me)
    },
  })
}

export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      // Nothing from this account may stay around for the next one.
      client.removeQueries({ queryKey: ['account'] })
      client.setQueryData(meKey, null)
    },
  })
}

/** Saves settings. Everything under the 'account' key depends on them. */
export function useSaveSettings() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: patchSettings,
    // One at a time, so that an old answer never lands on top of a new one.
    scope: { id: 'settings' },
    onSuccess: (settings) => {
      client.setQueryData<Me | null>(meKey, (me) => me && { ...me, settings })
      return client.invalidateQueries({ queryKey: ['account'] })
    },
  })
}

/** The photo is saved apart, but in the same line as the settings, which it changes. */
function useChangePhoto<T>(change: (input: T) => Promise<Settings>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    scope: { id: 'settings' },
    onSuccess: (settings) => client.setQueryData<Me | null>(meKey, (me) => me && { ...me, settings }),
  })
}

export const useSavePhoto = () => useChangePhoto((photo: Blob) => savePhoto(photo))
export const useRemovePhoto = () => useChangePhoto<void>(() => removePhoto())
export const useSaveUsername = () => useChangePhoto((username: string) => saveUsername(username))
