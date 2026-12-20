import alright from '../../assets/voices/alright-mate.mp3'
import caVa from '../../assets/voices/ca-va.mp3'
import che from '../../assets/voices/che-todo-bien.mp3'
import ciao from '../../assets/voices/ciao.mp3'
import belezaMaggie from '../../assets/voices/e-ai-beleza-maggie.mp3'
import beleza from '../../assets/voices/e-ai-beleza.mp3'
import genki from '../../assets/voices/genki-kimiko.mp3'
import fala from '../../assets/voices/fala-mermao.mp3'
import falaArchie from '../../assets/voices/fala-mermao-archie.mp3'
import falaFacundo from '../../assets/voices/fala-mermao-facundo.mp3'
import falaKat from '../../assets/voices/fala-mermao-kat.mp3'
import falaKimiko from '../../assets/voices/fala-mermao-kimiko.mp3'
import falaRemy from '../../assets/voices/fala-mermao-remy.mp3'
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
  '元気？': genki,
  'Ça va ?': caVa,
}

/** Everyone who talks in the app, each in their own city. */
export const people: { id: CharacterId; city: City; phrase: string; lang: string }[] = [
  { id: 'kat', city: 'zagreb', phrase: 'Kak si, brate?', lang: 'hr' },
  { id: 'julian', city: 'rio', phrase: 'Fala, mermão!', lang: 'pt-BR' },
  { id: 'maggie', city: 'torino', phrase: 'Ciao! Ti serve una mano?', lang: 'it' },
  { id: 'facundo', city: 'buenos-aires', phrase: 'Che, ¿todo bien?', lang: 'es-AR' },
  { id: 'archie', city: 'london', phrase: 'Alright, mate?', lang: 'en-GB' },
  { id: 'kimiko', city: 'kyoto', phrase: '元気？', lang: 'ja' },
  { id: 'remy', city: 'marseille', phrase: 'Ça va ?', lang: 'fr-FR' },
]

/**
 * Who learns Portuguese meets the friend from their own country, and the
 * friend says the first phrase in Portuguese, in their own voice.
 */
const inTheirVoice: Record<string, string> = {
  'kat Fala, mermão!': falaKat,
  'facundo Fala, mermão!': falaFacundo,
  'archie Fala, mermão!': falaArchie,
  'kimiko Fala, mermão!': falaKimiko,
  'remy Fala, mermão!': falaRemy,
  'maggie E aí, beleza?': belezaMaggie,
}

/** The recording of a phrase, in the voice of whoever says it when there is one. */
export const voiceOf = (phrase: string, speaker?: CharacterId): string | undefined =>
  (speaker && inTheirVoice[`${speaker} ${phrase}`]) || voices[phrase]

let audio: HTMLAudioElement | undefined

/** Plays one phrase, stopping the one before it. */
export function hear(phrase: string, speaker?: CharacterId) {
  audio?.pause()
  audio = new Audio(voiceOf(phrase, speaker))
  audio.play().catch(() => {}) // another phrase may take its place right away
}
