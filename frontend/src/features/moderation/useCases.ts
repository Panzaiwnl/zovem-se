import { useQuery } from '@tanstack/react-query'
import { fetchCases } from '../../api/moderation'
import { useMe } from '../auth/useAuth'

export const casesKey = ['account', 'moderation'] as const

/** The open cases. Only the moderator asks for them. */
export function useCases() {
  const { data: me } = useMe()
  return useQuery({ queryKey: casesKey, queryFn: fetchCases, enabled: !!me?.moderator, staleTime: 30_000 })
}
