import katManifest from '../../assets/characters/v3/kat.json'
import maggieManifest from '../../assets/characters/v3/maggie.json'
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
  | 'reading'
  | 'pronunciation'
  | 'coffee'
  | 'walking'
  | 'learning'
  | 'pronunciation_books'
  | 'phone_discovery'

/**
 * A drawing that moves. A strip has its frames side by side in one image. An
 * animated one is a WebP that plays by itself, with a poster for when it stops.
 * A still one never moves.
 */
export interface Clip {
  kind: 'strip' | 'animated' | 'still'
  image: string
  /** The frame shown when motion is off, and after a clip that plays once. */
  poster?: string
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
  speaking: Partial<Record<CharacterId, InteractionState>>
}

interface Animation {
  id: string
  webp: string
  poster: string
  width: number
  height: number
  suggestedLoop: boolean
  encoded: { webp: { frames: number; durationMs: number } }
}

/** The approved drawings of 2026: WebPs served from public/characters. */
function animations(manifest: { animations: Animation[] }) {
  const byId = new Map(manifest.animations.map((a) => [a.id, a]))
  const find = (id: string) => {
    const a = byId.get(id)
    if (!a) throw new Error(`no animation ${id}`)
    return a
  }
  const base = (a: Animation) => ({
    frames: a.encoded.webp.frames,
    durationMs: a.encoded.webp.durationMs,
    width: a.width,
    height: a.height,
    still: 0,
    calm: false,
    scenery: false,
    poster: a.poster,
  })
  return {
    /** Plays the WebP. */
    play: (id: string, loop = find(id).suggestedLoop): Clip => ({ ...base(find(id)), kind: 'animated', image: find(id).webp, loop }),
    /** Only the poster, for states that were not drawn yet. */
    still: (id: string): Clip => ({ ...base(find(id)), kind: 'still', image: find(id).poster, loop: true }),
  }
}

const kat = animations(katManifest)

/**
 * Julian and Kat, in Zagreb and wherever no other cast was drawn. States with
 * no new drawing show the poster of the closest one.
 */
export const julianAndKat: Cast = {
  clips: {
    idle: kat.still('greeting'),
    greeting: kat.play('greeting'),
    high_five: kat.play('high_five'),
    julian_talking: kat.play('conversation'),
    kat_listening: kat.play('conversation'),
    conversation: kat.play('conversation'),
    // A note on how people talk there: something new found on the phone.
    explaining: kat.play('phone_discovery'),
    phone_discovery: kat.play('phone_discovery'),
    reading: kat.play('reading'),
    // Julian thinks with the book open while the answer waits.
    thinking: kat.play('pronunciation_books'),
    encouragement: kat.play('pronunciation_books'),
    pronunciation: kat.play('pronunciation_books'),
    pronunciation_books: kat.play('pronunciation_books'),
    zagreb_conversation: kat.play('conversation'),
  },
  speaking: { julian: 'conversation', kat: 'conversation' },
}

const maggie = animations(maggieManifest)

/**
 * Julian and Maggie, in Turin. They talk over a coffee: it is the only drawing
 * of a conversation with the clothes she wears now.
 */
export const julianAndMaggie: Cast = {
  clips: {
    idle: maggie.still('coffee_conversation'),
    greeting: maggie.play('greeting'),
    high_five: maggie.play('high_five'),
    julian_talking: maggie.play('coffee_conversation'),
    kat_listening: maggie.play('coffee_conversation'),
    conversation: maggie.play('coffee_conversation'),
    explaining: maggie.play('coffee_conversation'),
    learning: maggie.play('coffee_conversation'),
    thinking: maggie.still('coffee_conversation'),
    encouragement: maggie.play('coffee_conversation'),
    coffee: maggie.play('coffee_conversation'),
    walking: maggie.play('walking'),
  },
  speaking: { julian: 'conversation', maggie: 'conversation' },
}

/** Maggie lives in Turin: the courses with Italian. Kat goes everywhere else. */
export const castOf = (course: { base_language: string; target_language: string } | undefined) =>
  course?.base_language === 'it' || course?.target_language === 'it' ? julianAndMaggie : julianAndKat

export const clipOf = (cast: Cast, state: InteractionState) => cast.clips[state] ?? cast.clips.idle

/** What they do while somebody of the cast talks. */
export const speakingOf = (cast: Cast, who: CharacterId): InteractionState => cast.speaking[who] ?? 'conversation'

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
