import manifest from '../../assets/characters/interactions/manifest.json'
import type { Cast, Clip } from './interactions'

// Only the gallery, which is left out of the published site, imports this.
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
  return { kind: 'strip', image, frames, durationMs, width, height, loop: repeatRecommended, still: 0, calm: false, scenery: false, ...extra }
}

/** The first drawings, kept to compare with the new ones while developing. */
export const julianAndKatV2: Cast = {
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

