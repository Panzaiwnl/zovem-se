import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  changePassword,
  confirmEmail,
  correctEmail,
  type Credentials,
  fetchAuthOptions,
  fetchMe,
  forgotPassword,
  login,
  logout,
  logoutOthers,
  type Me,
  patchSettings,
  removePhoto,
  resetPassword,
  savePhoto,
  saveUsername,
  sendEmailCode,
  type Settings,
  signup,
} from '../../api/me'
import { forgetLetter } from '../letter/opened'
import { offerToConfirm } from './confirmOffer'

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
      if (mode === 'signup' && me.confirm_email) offerToConfirm(me.id)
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

export function useAuthOptions(enabled: boolean) {
  return useQuery({ queryKey: ['auth-options'], queryFn: fetchAuthOptions, staleTime: 5 * 60_000, enabled })
}

export const useForgotPassword = () => useMutation({ mutationFn: forgotPassword })
export const useChangePassword = () => useMutation({ mutationFn: changePassword })
export const useLogoutOthers = () => useMutation({ mutationFn: logoutOthers })

/** The new password ends every session, and one may be open here. */
export function useResetPassword() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => client.invalidateQueries({ queryKey: meKey }),
  })
}

function useChangeEmail<T>(change: (input: T) => Promise<Me>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    // Only this much of the answer: the settings may have changed since.
    onSuccess: ({ email, confirm_email }) =>
      client.setQueryData<Me | null>(meKey, (me) => me && { ...me, email, confirm_email }),
    // The code may be spent, or the email confirmed on another device.
    onError: () => client.invalidateQueries({ queryKey: meKey }),
  })
}

export const useSendEmailCode = () => useChangeEmail<void>(() => sendEmailCode())
export const useConfirmEmail = () => useChangeEmail((code: string) => confirmEmail(code))
export const useCorrectEmail = () => useChangeEmail((c: Credentials) => correctEmail(c))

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
