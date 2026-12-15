import alright from '../../assets/voices/alright-mate.mp3'
import che from '../../assets/voices/che-todo-bien.mp3'
import ciao from '../../assets/voices/ciao.mp3'
import beleza from '../../assets/voices/e-ai-beleza.mp3'
import fala from '../../assets/voices/fala-mermao.mp3'
import kakSi from '../../assets/voices/kak-si.mp3'
import type { CharacterId } from '../characters/characters'
import type { City } from '../courses/city'

/**
 * Cards are only read aloud to who has an account, so the first phrase of
 * each course comes with the page. A phrase not listed here has no button.
 */
export const voices: Record<string, string> = {
  'Kak si, brate?': kakSi,
  'Che, ¿todo bien?': che,
  'Ciao! Ti serve una mano?': ciao,
  'Fala, mermão!': fala,
  'E aí, beleza?': beleza,
  'Alright, mate?': alright,
}

/** Everyone who talks in the app, each in their own city. */
export const people: { id: CharacterId; city: City; phrase: string; lang: string }[] = [
  { id: 'kat', city: 'zagreb', phrase: 'Kak si, brate?', lang: 'hr' },
  { id: 'julian', city: 'rio', phrase: 'Fala, mermão!', lang: 'pt-BR' },
  { id: 'maggie', city: 'torino', phrase: 'Ciao! Ti serve una mano?', lang: 'it' },
  { id: 'facundo', city: 'buenos-aires', phrase: 'Che, ¿todo bien?', lang: 'es-AR' },
  { id: 'archie', city: 'london', phrase: 'Alright, mate?', lang: 'en-GB' },
]

let audio: HTMLAudioElement | undefined

/** Plays one phrase, stopping the one before it. */
export function hear(phrase: string) {
  audio?.pause()
  audio = new Audio(voices[phrase])
  audio.play().catch(() => {}) // another phrase may take its place right away
}
