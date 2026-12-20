import { ApiError } from '../../api/client'
import type { Card } from '../../api/decks'
import { fetchSpeech, type Speech } from '../../api/tts'
import type { CharacterId } from '../characters/characters'

export type Outcome =
  | { by: 'server' }
  /** Read by a voice of the browser. */
  | { by: 'browser'; voice: string }
  /** Neither the server nor the browser has a voice for the language. */
  | { by: 'nobody' }
  /** The browser waits for the person to touch the page first. */
  | { by: 'blocked' }

// One element for everything: browsers unlock sound for each element.
let audio: HTMLAudioElement | undefined
let current: AbortController | undefined

let speaking = false
const listeners = new Set<() => void>()

function setSpeaking(next: boolean) {
  if (next === speaking) return
  speaking = next
  for (const listener of listeners) listener()
}

/** Whether something is being heard right now. */
export const isSpeaking = () => speaking

/** Calls back when a voice starts and when it ends, for any reason. */
export function onSpeaking(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Cards the server said it cannot read (e.g. own cards without Azure). Asked again on the next visit. */
const withoutServerVoice = new Set<string>()

/** A hundredth of a second of silence. */
const silence = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='

/**
 * iPhones only allow sound that starts during a touch, and ours starts later,
 * once the audio arrives. Starting both players with nothing to hear on the
 * first touch lets them play at any time from then on.
 */
export function unlockSoundOnFirstTouch() {
  const unlock = () => {
    window.removeEventListener('click', unlock, true)
    window.removeEventListener('keydown', unlock, true)
    audio ??= new Audio()
    // Something may already be playing where sound was never locked.
    if (audio.paused) {
      audio.src = silence
      audio.play().catch(() => {}) // a card may take its place right away
    }
    if (window.speechSynthesis && !window.speechSynthesis.speaking) {
      const nothing = new SpeechSynthesisUtterance(' ')
      nothing.volume = 0
      window.speechSynthesis.speak(nothing)
    }
  }
  // Capturing, to come before whatever the touch itself asks to hear.
  window.addEventListener('click', unlock, true)
  window.addEventListener('keydown', unlock, true)
}

export function stopSpeaking() {
  current?.abort()
  audio?.pause()
  window.speechSynthesis?.cancel()
  setSpeaking(false)
}

/** Reads the front of a card, with the voice of a character. Resolves to undefined if stopped before that. */
export async function speak(card: Card, lang: string, rate: number, who: CharacterId): Promise<Outcome | undefined> {
  stopSpeaking()
  const { signal } = (current = new AbortController())

  // Nothing may play before the first touch or key press.
  if (navigator.userActivation?.hasBeenActive === false) return { by: 'blocked' }

  if (!withoutServerVoice.has(card.id)) {
    try {
      const speech = await fetchSpeech(card.id, rate, who, signal)
      if (signal.aborted) return undefined
      return await play(speech, signal)
    } catch (error) {
      if (signal.aborted) return undefined
      if (error instanceof ApiError && error.code === 'tts_unavailable') withoutServerVoice.add(card.id)
    }
  }

  const voice = pickVoice(await browserVoices(), lang)
  if (signal.aborted) return undefined
  return voice ? readWith(voice, card, rate, signal) : { by: 'nobody' }
}

/** Plays a recording that comes with the site, such as a line of the story. Resolves to undefined if stopped before that. */
export async function playRecording(url: string, rate: number): Promise<Outcome | undefined> {
  stopSpeaking()
  const { signal } = (current = new AbortController())
  if (navigator.userActivation?.hasBeenActive === false) return { by: 'blocked' }
  try {
    const res = await fetch(url, { signal })
    if (!res.ok) return { by: 'nobody' }
    const sound = await res.blob()
    if (signal.aborted) return undefined
    return await play({ sound, playbackRate: rate }, signal)
  } catch {
    // The line is on the screen, so the story goes on without its sound.
    return signal.aborted ? undefined : { by: 'nobody' }
  }
}

function readWith(voice: SpeechSynthesisVoice, card: Card, rate: number, signal: AbortSignal): Outcome {
  const utterance = new SpeechSynthesisUtterance(card.speak_text ?? card.front)
  utterance.voice = voice
  utterance.lang = voice.lang
  utterance.rate = rate
  // One that was stopped may still report its end, after the next one started.
  const report = (now: boolean) => () => !signal.aborted && setSpeaking(now)
  utterance.onstart = report(true)
  utterance.onend = report(false)
  utterance.onerror = report(false)
  window.speechSynthesis.speak(utterance)
  return { by: 'browser', voice: voice.name }
}

/** Gets the audio of a card ready in the browser cache. */
export function prepare(card: Card, _lang: string, rate: number, who: CharacterId) {
  if (!withoutServerVoice.has(card.id)) fetchSpeech(card.id, rate, who).catch(() => {})
}

async function play({ sound, playbackRate }: Speech, signal: AbortSignal): Promise<Outcome | undefined> {
  audio ??= new Audio()
  const url = URL.createObjectURL(sound)
  if (audio.src) URL.revokeObjectURL(audio.src)
  audio.src = url
  // Changing the source resets the speed to the default one.
  audio.defaultPlaybackRate = playbackRate
  audio.playbackRate = playbackRate
  audio.onended = audio.onerror = () => !signal.aborted && setSpeaking(false)
  try {
    await audio.play()
    if (!signal.aborted) setSpeaking(!audio.ended)
    return { by: 'server' }
  } catch (error) {
    if (signal.aborted) return undefined
    if (error instanceof DOMException && error.name === 'NotAllowedError') return { by: 'blocked' }
    throw error
  }
}

/** Prefers the exact accent, then any voice of the same language. */
export function pickVoice(voices: SpeechSynthesisVoice[], lang: string) {
  const tag = (value: string) => value.replace('_', '-').toLowerCase()
  const language = (value: string) => tag(value).split('-')[0]
  return (
    voices.find((voice) => tag(voice.lang) === tag(lang)) ??
    voices.find((voice) => language(voice.lang) === language(lang))
  )
}

/** Some browsers only know their voices a moment after the page loads. */
async function browserVoices() {
  const synthesis = window.speechSynthesis
  if (!synthesis) return []
  if (synthesis.getVoices().length === 0) {
    await new Promise((resolve) => {
      synthesis.addEventListener('voiceschanged', resolve, { once: true })
      setTimeout(resolve, 1000)
    })
  }
  return synthesis.getVoices()
}
