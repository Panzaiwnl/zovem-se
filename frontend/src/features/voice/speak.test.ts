import { expect, test } from 'vitest'
import { pickVoice } from './speak'

const voices = ['es-ES', 'pt_PT', 'es_AR', 'pt-BR', 'hr-HR'].map((lang) => ({ lang, name: lang }) as SpeechSynthesisVoice)

test('prefers the accent, then the language', () => {
  expect(pickVoice(voices, 'es-AR')?.name).toBe('es_AR')
  expect(pickVoice(voices, 'pt-BR')?.name).toBe('pt-BR')
  expect(pickVoice(voices, 'hr')?.name).toBe('hr-HR')
  expect(pickVoice(voices.slice(0, 2), 'es-AR')?.name).toBe('es-ES')
  expect(pickVoice(voices.slice(0, 4), 'hr')).toBeUndefined()
})
