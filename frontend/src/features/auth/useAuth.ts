import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchMe, login, logout, signup } from '../../api/me'

const meKey = ['me']

export function useMe() {
  return useQuery({ queryKey: meKey, queryFn: fetchMe, staleTime: 5 * 60_000 })
}

export function useEnter(mode: 'login' | 'signup') {
  const client = useQueryClient()
  return useMutation({
    mutationFn: mode === 'login' ? login : signup,
    onSuccess: (me) => client.setQueryData(meKey, me),
  })
}

export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      // Nothing from this account may stay around for the next one.
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== meKey[0] })
      client.setQueryData(meKey, null)
    },
  })
}
