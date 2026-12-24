import { useCallback, useEffect, useRef, useState } from 'react'
import { stopSpeaking } from '../voice/speak'

/** The parts of the Web Speech API used here. Only Chrome, Edge and Safari have it. */
interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((event: { error?: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type RecognitionClass = new () => Recognition

const RecognitionClass = (): RecognitionClass | undefined => {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/** Whether this browser can try to understand what the person says. */
export const canRecognize = () => RecognitionClass() !== undefined

/**
 * Listens once and gives back every way it understood the phrase, best first.
 * Nothing is kept or sent anywhere by the app: the browser does the listening.
 */
export function useRecognition(lang: string) {
  const [state, setState] = useState<'idle' | 'listening'>('idle')
  const current = useRef<Recognition>()

  useEffect(() => () => current.current?.abort(), [])

  const listen = useCallback(
    () =>
      new Promise<string[]>((resolve) => {
        const Class = RecognitionClass()
        if (!Class) return resolve([])
        // Release any active TTS/audio session before opening the mic (critical on iOS Safari).
        stopSpeaking()
        current.current?.abort()
        const recognition = new Class()
        recognition.lang = lang
        recognition.continuous = false
        recognition.interimResults = false
        recognition.maxAlternatives = 3
        let heard: string[] = []
        let settled = false
        const done = () => {
          if (settled) return
          settled = true
          current.current = undefined
          setState('idle')
          resolve(heard)
        }
        recognition.onresult = (event) => {
          const last = event.results[event.results.length - 1]
          if (last) heard = Array.from({ length: last.length }, (_, i) => last[i].transcript).filter(Boolean)
        }
        recognition.onerror = () => undefined
        recognition.onend = done
        current.current = recognition
        setState('listening')
        try {
          recognition.start()
        } catch {
          done()
        }
      }),
    [lang],
  )

  /** Stops listening and lets the browser deliver what it already heard (needed on mobile Safari). */
  const finish = useCallback(() => {
    try {
      current.current?.stop()
    } catch {
      current.current?.abort()
    }
  }, [])

  const stop = useCallback(() => {
    current.current?.abort()
    current.current = undefined
    setState('idle')
  }, [])

  return { listen, finish, stop, listening: state === 'listening' }
}
