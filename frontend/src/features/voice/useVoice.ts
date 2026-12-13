import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import type { Card } from '../../api/decks'
import { type Me, patchSettings, type Settings } from '../../api/me'
import { useMe } from '../auth/useAuth'
import { type Outcome, speak, stopSpeaking } from './speak'

const slowRate = 0.7

/** Reading automatically and slowly. Changes show up before being saved. */
export function useVoiceSettings() {
  const client = useQueryClient()
  const settings = useMe().data?.settings
  const { mutate } = useMutation({
    mutationFn: patchSettings,
    scope: { id: 'voice-settings' },
    onMutate: (changes: Partial<Settings>) =>
      client.setQueryData<Me | null>(['me'], (me) => me && { ...me, settings: { ...me.settings, ...changes } }),
    onError: () => client.invalidateQueries({ queryKey: ['me'] }),
  })
  const rate = settings?.speech_rate ?? 1
  return {
    auto: settings?.auto_speak ?? true,
    setAuto: (auto: boolean) => mutate({ auto_speak: auto }),
    rate,
    slow: rate < 1,
    /** Returns the new rate. */
    setSlow: (slow: boolean) => {
      const next = slow ? slowRate : 1
      mutate({ speech_rate: next })
      return next
    },
  }
}

/** Reads cards aloud and stops when the page is left. */
export function useSpeaker(lang: string) {
  const [last, setLast] = useState<{ card: Card; rate: number; outcome: Outcome }>()

  const read = useCallback(
    async (card: Card, rate: number) => {
      const outcome = await speak(card, lang, rate)
      if (outcome) setLast({ card, rate, outcome })
      return outcome
    },
    [lang],
  )

  useEffect(() => stopSpeaking, [])

  // What could not be read before the first touch is read on it.
  const waiting = last?.outcome.by === 'blocked' ? last : undefined
  useEffect(() => {
    if (!waiting) return
    const start = () => void read(waiting.card, waiting.rate)
    window.addEventListener('pointerup', start, { once: true })
    window.addEventListener('keyup', start, { once: true })
    return () => {
      window.removeEventListener('pointerup', start)
      window.removeEventListener('keyup', start)
    }
  }, [waiting, read])

  return { read, last }
}
