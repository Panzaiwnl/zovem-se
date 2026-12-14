import type { CharacterId } from '../features/characters/characters'
import { ApiError } from './client'

export interface Speech {
  sound: Blob
  /** How fast to play it to get the speed that was asked for. */
  playbackRate: number
}

/** The card read aloud by a character. */
export async function fetchSpeech(cardId: string, rate: number, who: CharacterId, signal?: AbortSignal): Promise<Speech> {
  const res = await fetch(`/api/tts?card=${encodeURIComponent(cardId)}&rate=${rate}&voice=${who}`, { method: 'GET', signal })
  if (res.ok) {
    const recordedRate = Number(res.headers.get('X-Speech-Rate')) || rate
    return {
      sound: await res.blob(),
      playbackRate: rate / recordedRate,
    }
  }
  const data = await res.json().catch(() => null)
  throw new ApiError(res.status, data?.error?.code ?? 'unknown')
}
