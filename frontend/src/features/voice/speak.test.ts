import { expect, test, vi } from 'vitest'
import { pickVoice, unlockSoundOnFirstTouch } from './speak'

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
