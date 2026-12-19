import { useSyncExternalStore } from 'react'

export type Effect = 'right' | 'wrong' | 'finished'

interface Note {
  /** Pitch, in hertz. */
  pitch: number
  /** When it starts and how long it rings, in seconds. */
  at: number
  length: number
}

/** Two notes going up, two soft low ones going down, and a little fanfare. */
const tunes: Record<Effect, { wave: OscillatorType; volume: number; notes: Note[] }> = {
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
      if (next) playEffect('right')
    },
  ] as const
}

let context: AudioContext | undefined

/** Plays a short sound, made on the spot: there is no file to wait for, and voices go on. */
export function playEffect(effect: Effect) {
  if (!isOn() || typeof AudioContext === 'undefined') return
  try {
    context ??= new AudioContext()
    // Browsers start it suspended, and iPhones suspend it again after the microphone.
    if (context.state !== 'running') context.resume().catch(() => {})
    const { wave, volume, notes } = tunes[effect]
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
