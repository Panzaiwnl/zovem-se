import { ApiError } from './client'

export interface Speech {
  sound: Blob
  /** How fast to play it to get the speed that was asked for. */
  playbackRate: number
  /** A spare recording, worse than a good voice of the browser. */
  recorded: boolean
}

/** The card read aloud. */
export async function fetchSpeech(cardId: string, rate: number, signal?: AbortSignal): Promise<Speech> {
  const res = await fetch(`/api/tts?card=${encodeURIComponent(cardId)}&rate=${rate}`, { method: 'GET', signal })
  if (res.ok) {
    const recordedRate = Number(res.headers.get('X-Speech-Rate')) || rate
    return {
      sound: await res.blob(),
      playbackRate: rate / recordedRate,
      recorded: res.headers.get('X-Speech-Source') === 'recording',
    }
  }
  const data = await res.json().catch(() => null)
  throw new ApiError(res.status, data?.error?.code ?? 'unknown')
}
