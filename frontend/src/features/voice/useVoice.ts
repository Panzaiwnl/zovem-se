import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import type { Card } from '../../api/decks'
import { type Me, patchSettings, type Settings } from '../../api/me'
import { useMe } from '../auth/useAuth'
import type { CharacterId } from '../characters/characters'
import { useLead } from '../characters/useLead'
import { isSpeaking, onSpeaking, type Outcome, playRecording, speak, stopSpeaking } from './speak'

const slowRate = 0.7

/** Reading automatically and slowly. Changes show up before being saved. */
export function useVoiceSettings() {
  const client = useQueryClient()
  const settings = useMe().data?.settings
  const { mutate } = useMutation({
    mutationFn: patchSettings,
    scope: { id: 'settings' },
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

/** Whether a voice is being heard, from its start to its end. */
export const useSpeaking = () => useSyncExternalStore(onSpeaking, isSpeaking)

/**
 * The recording of what is on the screen, if there is one: heard when it
 * appears, for who likes it read automatically, and again when asked for.
 * The moment tells apart two lines in a row with the same words.
 */
export function useRecording(url: string | undefined, moment: string | undefined) {
  const { auto, rate } = useVoiceSettings()
  const [blocked, setBlocked] = useState(false)

  const play = useCallback(async () => {
    if (!url) return
    const outcome = await playRecording(url, rate)
    if (outcome) setBlocked(outcome.by === 'blocked')
  }, [url, rate])

  useEffect(() => {
    setBlocked(false)
    if (auto && url) void play()
    // Changing the settings does not say it again.
    return stopSpeaking
  }, [url, moment])

  // What could not be heard before the first touch is heard on it.
  useEffect(() => {
    if (!blocked) return
    const start = () => void play()
    window.addEventListener('click', start, { once: true })
    window.addEventListener('keyup', start, { once: true })
    return () => {
      window.removeEventListener('click', start)
      window.removeEventListener('keyup', start)
    }
  }, [blocked, play])

  return play
}

/** Reads cards aloud and stops when the page is left. Without saying who, it is whoever says the cards of the language. */
export function useSpeaker(lang: string) {
  const lead = useLead(lang)
  const [last, setLast] = useState<{ card: Card; rate: number; who?: CharacterId; outcome: Outcome }>()

  const read = useCallback(
    async (card: Card, rate: number, who?: CharacterId) => {
      const outcome = await speak(card, lang, rate, who ?? lead)
      if (outcome) setLast({ card, rate, who, outcome })
      return outcome
    },
    [lang, lead],
  )

  useEffect(() => stopSpeaking, [])

  // What could not be read before the first touch is read on it.
  const waiting = last?.outcome.by === 'blocked' ? last : undefined
  useEffect(() => {
    if (!waiting) return
    const start = () => void read(waiting.card, waiting.rate, waiting.who)
    window.addEventListener('click', start, { once: true })
    window.addEventListener('keyup', start, { once: true })
    return () => {
      window.removeEventListener('click', start)
      window.removeEventListener('keyup', start)
    }
  }, [waiting, read])

  return { read, last }
}
