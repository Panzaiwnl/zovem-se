import manifest from '../../assets/characters/interactions/manifest.json'
import type { CharacterId } from './characters'

/** What a cast can be doing. Whatever was not drawn yet shows the idle one. */
export type InteractionState =
  | 'idle'
  | 'greeting'
  | 'high_five'
  | 'julian_talking'
  | 'kat_listening'
  | 'conversation'
  | 'explaining'
  | 'thinking'
  | 'encouragement'
  | 'zagreb_conversation'

/** Frames side by side in one image, all with the same size. */
export interface Clip {
  image: string
  frames: number
  /** One time through all the frames. */
  durationMs: number
  width: number
  height: number
  /** Goes on until something else happens. The others play once. */
  loop: boolean
  /** The frame that says it best alone, for when motion is off. */
  still: number
  /** Loops that only fill a wait stay still most of the time. */
  calm: boolean
  /** Comes with its own city, and fills the whole scene. */
  scenery: boolean
}

/** Characters drawn together. */
export interface Cast {
  clips: Partial<Record<InteractionState, Clip>> & { idle: Clip }
  /** What they do while each one is heard. */
  speaking: Record<CharacterId, InteractionState>
}

const images = import.meta.glob<string>('../../assets/characters/interactions/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

type Extra = Partial<Pick<Clip, 'still' | 'calm' | 'scenery'>>

/** Sizes and times come from the manifest of the drawings. */
function clip(name: keyof typeof manifest, extra: Extra = {}): Clip {
  const { src, frames, durationMs, width, height, repeatRecommended } = manifest[name]
  const image = images[`../../assets/characters/interactions/${src}`]
  return { image, frames, durationMs, width, height, loop: repeatRecommended, still: 0, calm: false, scenery: false, ...extra }
}

/** Another cast, or another city, is one more object like this one. */
export const julianAndKat: Cast = {
  clips: {
    idle: clip('idle', { calm: true }),
    greeting: clip('greeting', { still: 12 }),
    high_five: clip('high_five', { still: 12 }),
    julian_talking: clip('julian_talking', { still: 4 }),
    kat_listening: clip('kat_listening', { calm: true }),
    conversation: clip('conversation', { still: 12 }),
    explaining: clip('explaining', { still: 8 }),
    thinking: clip('thinking', { still: 4 }),
    encouragement: clip('encouragement', { still: 8 }),
    zagreb_conversation: clip('zagreb_conversation', { still: 4, calm: true, scenery: true }),
  },
  // There is no drawing where only Kat talks.
  speaking: { julian: 'julian_talking', kat: 'conversation' },
}

export const clipOf = (cast: Cast, state: InteractionState) => cast.clips[state] ?? cast.clips.idle

/** Something to play, and what comes after it. */
export interface Cue {
  /** A new one plays again, even with the same state. */
  id: string
  state: InteractionState
  /** Once the state ends. Without it, the state stays. */
  rest?: InteractionState
  /** How long the state takes. Otherwise, once through its frames. */
  ms?: number
}

/** About how long it takes to say a text, in whole turns of the clip. */
export function sayingMs({ durationMs }: Clip, text: string) {
  return durationMs * Math.min(4, Math.max(1, Math.round((text.length * 70) / durationMs)))
}
