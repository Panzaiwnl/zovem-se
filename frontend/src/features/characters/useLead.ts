import { useMe } from '../auth/useAuth'
import { type CharacterId, speakerOf } from './characters'

/** The main character for whoever studies: Kat for the account with the letter, whatever the language. */
export function useLead(language: string | undefined): CharacterId {
  const { data: me } = useMe()
  return me?.letter ? 'kat' : speakerOf(language)
}
