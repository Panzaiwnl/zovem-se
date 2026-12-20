import archieManifest from '../../assets/characters/v3/archie.json'
import katKimikoManifest from '../../assets/characters/v3/kat-kimiko.json'
import kimikoManifest from '../../assets/characters/v3/kimiko.json'
import katManifest from '../../assets/characters/v3/kat.json'
import facundoManifest from '../../assets/characters/v3/facundo.json'
import maggieManifest from '../../assets/characters/v3/maggie.json'
import remyManifest from '../../assets/characters/v3/remy.json'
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

const facundo = animations(facundoManifest)

/**
 * Julian and Facundo, in Buenos Aires: they met in La Boca, on the way to a
 * Boca match. Only the greeting and the high five were drawn so far, so they
 * stand as in the greeting while they talk.
 */
export const julianAndFacundo: Cast = {
  clips: {
    idle: facundo.still('greeting'),
    greeting: facundo.play('greeting'),
    high_five: facundo.play('high_five'),
    encouragement: facundo.play('high_five'),
  },
  speaking: { julian: 'idle', facundo: 'idle' },
}

const archie = animations(archieManifest)

/**
 * Julian and Archie, in London. Archie is a very polite and elegant Londoner.
 * Only the greeting moves: the rest are drawings that stand still.
 */
export const julianAndArchie: Cast = {
  clips: {
    idle: archie.still('conversation'),
    greeting: archie.play('greeting'),
    high_five: archie.still('high_five'),
    julian_talking: archie.still('conversation'),
    kat_listening: archie.still('looking_back'),
    conversation: archie.still('conversation'),
    explaining: archie.still('laughing'),
    learning: archie.still('celebration'),
    thinking: archie.still('thinking'),
    encouragement: archie.still('encouragement'),
    coffee: archie.still('tea_time'),
    walking: archie.still('looking_back'),
  },
  speaking: { julian: 'conversation', archie: 'conversation' },
}

/** Kimiko's drawings stand still: the greeting, and the study with a book. */
function withKimiko(drawings: ReturnType<typeof animations>): Cast['clips'] {
  const greeting = drawings.still('greeting')
  const study = drawings.still('study')
  return {
    idle: greeting,
    greeting,
    julian_talking: greeting,
    kat_listening: greeting,
    conversation: greeting,
    walking: greeting,
    explaining: study,
    learning: study,
    reading: study,
    thinking: study,
    pronunciation: study,
    encouragement: study,
  }
}

/** Julian and Kimiko, a young woman from Kyoto who always has her little fox on her shoulder. */
export const julianAndKimiko: Cast = {
  clips: withKimiko(animations(kimikoManifest)),
  speaking: { julian: 'conversation', kimiko: 'conversation' },
}

/** Kat and Kimiko, for who speaks Croatian and learns Japanese. Julian is not there. */
export const katAndKimiko: Cast = {
  clips: withKimiko(animations(katKimikoManifest)),
  speaking: { kat: 'conversation', kimiko: 'conversation' },
}

const remy = animations(remyManifest)

/** Julian and Rémy, in Marseille. They move when they greet, celebrate and cook, and stand still while they talk. */
export const julianAndRemy: Cast = {
  clips: {
    idle: remy.still('greeting'),
    greeting: remy.play('greeting'),
    high_five: remy.play('high_five'),
    encouragement: remy.play('high_five'),
    learning: remy.play('cooking'),
    explaining: remy.still('cooking'),
  },
  speaking: { julian: 'idle', remy: 'idle' },
}

const speaks = (course: { base_language: string; target_language: string } | undefined, language: string) =>
  !!course && (course.base_language.startsWith(language) || course.target_language.startsWith(language))

/** Maggie lives in Turin, Facundo in Buenos Aires, Archie in London, Kimiko in Kyoto, Rémy in Marseille: the courses with their language. Kat goes everywhere else. */
export const castOf = (course: { base_language: string; target_language: string } | undefined) =>
  speaks(course, 'ja')
    ? course?.base_language.startsWith('hr')
      ? katAndKimiko
      : julianAndKimiko
    : speaks(course, 'it')
    ? julianAndMaggie
    : speaks(course, 'es')
      ? julianAndFacundo
      : speaks(course, 'en')
        ? julianAndArchie
        : speaks(course, 'fr')
          ? julianAndRemy
          : julianAndKat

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
