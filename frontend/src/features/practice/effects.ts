import { useSyncExternalStore } from 'react'
import badge from '../../assets/effects/badge.mp3'
import finished from '../../assets/effects/finished.mp3'
import level from '../../assets/effects/level.mp3'
import quest from '../../assets/effects/quest.mp3'
import right from '../../assets/effects/right.mp3'
import streak from '../../assets/effects/streak.mp3'
import wrong from '../../assets/effects/wrong.mp3'

const files = { right, wrong, finished, streak, level, badge, quest }

/** Sounds that have no file: they are always made on the spot. */
type Made = 'message'

export type Effect = keyof typeof files | Made

/** Rewards wait for the sound before them, such as the end of the lesson. */
const rewards: Effect[] = ['level', 'badge', 'quest']

interface Note {
  /** Pitch, in hertz. */
  pitch: number
  /** When it starts and how long it rings, in seconds. */
  at: number
  length: number
}

/** Made on the spot, for when the recorded sound has not arrived. */
const tunes: Record<'right' | 'wrong' | 'finished' | Made, { wave: OscillatorType; volume: number; notes: Note[] }> = {
  right: {
    wave: 'triangle',
    volume: 0.22,
    notes: [
      { pitch: 659, at: 0, length: 0.14 },
      { pitch: 988, at: 0.09, length: 0.3 },
    ],
  },
  wrong: {
    wave: 'triangle',
    volume: 0.2,
    notes: [
      { pitch: 262, at: 0, length: 0.16 },
      { pitch: 208, at: 0.13, length: 0.3 },
    ],
  },
  finished: {
    wave: 'triangle',
    volume: 0.2,
    notes: [
      { pitch: 523, at: 0, length: 0.18 },
      { pitch: 659, at: 0.12, length: 0.18 },
      { pitch: 784, at: 0.24, length: 0.18 },
      { pitch: 1047, at: 0.36, length: 0.7 },
      { pitch: 659, at: 0.36, length: 0.7 },
    ],
  },
  // A soft "plim" when a friend writes.
  message: {
    wave: 'sine',
    volume: 0.25,
    notes: [
      { pitch: 1175, at: 0, length: 0.12 },
      { pitch: 1568, at: 0.08, length: 0.35 },
    ],
  },
}

const storageKey = 'zovemse.effects'
const listeners = new Set<() => void>()

const isOn = () => localStorage.getItem(storageKey) !== 'off'

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Whether the exercises make sounds, remembered on this device. */
export function useEffectsSetting() {
  const on = useSyncExternalStore(subscribe, isOn)
  return [
    on,
    (next: boolean) => {
      if (next) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, 'off')
      for (const listener of listeners) listener()
      // Turning it on plays a sample.
      if (next) {
        loadEffects()
        playEffect('right')
      }
    },
  ] as const
}

let context: AudioContext | undefined
const loaded: Partial<Record<Effect, AudioBuffer>> = {}
let loading = false
/** When the last sound ends, in the time of the context. */
let busyUntil = 0

/** Gets the sounds ready, so that none is late. Asking again does nothing. */
export function loadEffects() {
  if (loading || !isOn() || typeof OfflineAudioContext === 'undefined') return
  loading = true
  // Browsers let this one decode before the first touch, without warnings.
  const decoder = new OfflineAudioContext(1, 1, 44100)
  for (const [name, url] of Object.entries(files) as [keyof typeof files, string][]) {
    fetch(url)
      .then((res) => res.arrayBuffer())
      .then((data) => decoder.decodeAudioData(data))
      .then((sound) => {
        loaded[name] = sound
      })
      .catch(() => {})
  }
}

/** Plays a short sound, without stopping the voices. */
export function playEffect(effect: Effect) {
  if (!isOn() || typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    // Browsers start it suspended, and iPhones suspend it again after the microphone.
    if (context.state !== 'running') context.resume().catch(() => {})
    const sound = loaded[effect]
    if (sound) {
      const start = rewards.includes(effect) ? Math.max(context.currentTime, busyUntil) : context.currentTime
      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = sound
      gain.gain.value = 0.4
      source.connect(gain).connect(context.destination)
      source.start(start)
      busyUntil = start + sound.duration
      return
    }
    if (rewards.includes(effect)) return
    const { wave, volume, notes } = tunes[effect in tunes ? (effect as keyof typeof tunes) : 'right']
    for (const { pitch, at, length } of notes) {
      const start = context.currentTime + at
      const tone = context.createOscillator()
      const gain = context.createGain()
      tone.type = wave
      tone.frequency.value = pitch
      // Quick in and slow out, without clicks.
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
      tone.connect(gain).connect(context.destination)
      tone.start(start)
      tone.stop(start + length)
    }
  } catch {
    // An exercise never stops because of its sound.
  }
}
