import { useMe } from '../auth/useAuth'
import { type CharacterId, speakerOf } from './characters'

/** Who says the cards. The account with the letter has Kat, but never in Italian. */
export function useLead(language: string | undefined): CharacterId {
  const { data: me } = useMe()
  return me?.letter && !language?.startsWith('it') ? 'kat' : speakerOf(language)
}
