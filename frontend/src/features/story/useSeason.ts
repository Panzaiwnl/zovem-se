import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { fetchLetter } from '../../api/letter'
import { useMe } from '../auth/useAuth'
import { characters } from '../characters/characters'
import { named, seasonOf } from './story'

/**
 * The story of a course. The account with the letter is the main character of
 * hers, by her own name, which only the server knows.
 */
export function useSeason(course: string) {
  const isHers = useMe().data?.letter === true
  const letter = useQuery({ queryKey: ['account', 'letter'], queryFn: fetchLetter, enabled: isHers, staleTime: Infinity })
  const kat = (isHers && letter.data?.name) || characters.kat.name
  const season = useMemo(() => {
    const found = seasonOf(course)
    return found && named(found, kat)
  }, [course, kat])
  return { season, kat, isPending: isHers && letter.isPending }
}
