import { expect, test, vi } from 'vitest'
import type { Card } from '../../api/decks'
import { pickVoice, speak, unlockSoundOnFirstTouch } from './speak'

const voices = ['es-ES', 'pt_PT', 'es_AR', 'pt-BR', 'hr-HR'].map((lang) => ({ lang, name: lang }) as SpeechSynthesisVoice)

test('prefers the accent, then the language', () => {
  expect(pickVoice(voices, 'es-AR')?.name).toBe('es_AR')
  expect(pickVoice(voices, 'pt-BR')?.name).toBe('pt-BR')
  expect(pickVoice(voices, 'hr')?.name).toBe('hr-HR')
  expect(pickVoice(voices.slice(0, 2), 'es-AR')?.name).toBe('es-ES')
  expect(pickVoice(voices.slice(0, 4), 'hr')).toBeUndefined()
})

test('the first touch unlocks both players, only once', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  const speak = vi.fn()
  vi.stubGlobal('SpeechSynthesisUtterance', class { volume = 1 })
  vi.stubGlobal('speechSynthesis', { speaking: false, speak })
  unlockSoundOnFirstTouch()
  expect(play).not.toHaveBeenCalled()

  document.body.click()
  // Already called here: on iPhones it only counts during the touch.
  expect(play).toHaveBeenCalledOnce()
  expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ volume: 0 }))

  document.body.click()
  expect(play).toHaveBeenCalledOnce()
})

test('tts_unavailable on one card does not disable server audio for other cards in the same language', async () => {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.includes('card=own-1')) {
      return new Response(JSON.stringify({ error: { code: 'tts_unavailable', message: 'Sem voz' } }), { status: 503 })
    }
    return new Response(new Blob(['audio'], { type: 'audio/mpeg' }), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('speechSynthesis', { getVoices: () => [], cancel: vi.fn(), addEventListener: vi.fn() })
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:ok'), revokeObjectURL: vi.fn() })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()

  const own = { id: 'own-1', front: 'Minha frase' } as Card
  const official = { id: 'off-1', front: 'Bok' } as Card

  expect(await speak(own, 'hr', 1, 'kat')).toEqual({ by: 'nobody' })
  // Second card in the same language still calls /api/tts and plays server audio.
  expect(await speak(official, 'hr', 1, 'kat')).toEqual({ by: 'server' })
  expect(fetchMock.mock.calls.some(([url]) => String(url).includes('card=off-1'))).toBe(true)
})
