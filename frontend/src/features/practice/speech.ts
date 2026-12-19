import { useCallback, useEffect, useRef, useState } from 'react'

/** The parts of the Web Speech API used here. Only Chrome, Edge and Safari have it. */
interface Recognition {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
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
        current.current?.abort()
        const recognition = new Class()
        recognition.lang = lang
        recognition.interimResults = false
        recognition.maxAlternatives = 3
        let heard: string[] = []
        recognition.onresult = (event) => {
          const first = event.results[0]
          heard = Array.from({ length: first.length }, (_, i) => first[i].transcript)
        }
        recognition.onerror = () => undefined
        recognition.onend = () => {
          setState('idle')
          resolve(heard)
        }
        current.current = recognition
        setState('listening')
        try {
          recognition.start()
        } catch {
          current.current = undefined
          setState('idle')
          resolve([])
        }
      }),
    [lang],
  )

  const stop = useCallback(() => {
    current.current?.abort()
    current.current = undefined
    setState('idle')
  }, [])

  return { listen, stop, listening: state === 'listening' }
}
