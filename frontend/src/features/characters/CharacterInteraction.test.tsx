import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { studyCue } from '../study/companions'
import { CharacterInteraction } from './CharacterInteraction'
import { castOf, type Cue, julianAndArchie, julianAndFacundo, julianAndKat, julianAndMaggie, sayingMs } from './interactions'

let asked: string[]

beforeEach(() => {
  asked = []
  localStorage.clear()
  vi.useFakeTimers()
  vi.stubGlobal('Image', class {
    onload = () => {}
    set src(url: string) {
      asked.push(url)
      setTimeout(() => this.onload(), 10)
    }
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

async function show(first: Cue) {
  const view = render(<CharacterInteraction cue={first} />)
  await pass(20)
  const box = view.container.firstElementChild as HTMLElement
  return {
    state: () => box.dataset.state,
    drawing: () => box.lastElementChild as HTMLElement,
    change: (cue: Cue) => view.rerender(<CharacterInteraction cue={cue} />),
    unmount: view.unmount,
  }
}

test('an event plays once and then rests', async () => {
  const { state } = await show({ id: 'a', state: 'high_five', rest: 'idle' })
  expect(state()).toBe('high_five')
  await pass(julianAndKat.clips.high_five!.durationMs - 100)
  expect(state()).toBe('high_five')
  await pass(200)
  expect(state()).toBe('idle')
})

test('a new cue takes the place of the timer of the last one', async () => {
  const { state, change, unmount } = await show({ id: 'a', state: 'encouragement', rest: 'thinking' })
  await pass(600)
  change({ id: 'b', state: 'high_five', rest: 'idle' })
  await pass(700)
  expect(state()).toBe('high_five')
  await pass(900)
  expect(state()).toBe('idle')
  change({ id: 'c', state: 'high_five', rest: 'idle' })
  unmount()
  expect(vi.getTimerCount()).toBe(0)
})

test('a loop goes on between cues and an event starts over', async () => {
  const { drawing, change } = await show({ id: 'a', state: 'idle' })
  const loop = drawing()
  change({ id: 'b', state: 'idle' })
  expect(drawing()).toBe(loop)
  change({ id: 'c', state: 'greeting' })
  await pass(20)
  const event = drawing()
  change({ id: 'd', state: 'greeting' })
  await pass(0)
  expect(drawing()).not.toBe(event)
})

const src = (drawing: HTMLElement) => drawing.getAttribute('src')

test('nothing moves when the person or the system asks for it', async () => {
  const moving = await show({ id: 'a', state: 'conversation' })
  expect(src(moving.drawing())).toMatch(/conversation\.webp$/)
  moving.unmount()

  localStorage.setItem('zovemse.motion', 'off')
  const off = await show({ id: 'a', state: 'conversation' })
  expect(src(off.drawing())).toMatch(/conversation_poster\.png$/)
  expect(asked.some((url) => url.endsWith('.webp'))).toBe(true) // only from the first one
  off.unmount()

  localStorage.clear()
  asked = []
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }))
  const reduced = await show({ id: 'a', state: 'conversation' })
  expect(src(reduced.drawing())).toMatch(/\.png$/)
  expect(asked.filter((url) => url.endsWith('.webp'))).toEqual([])
})

test('a drawing that plays once stops on its poster', async () => {
  const { drawing } = await show({ id: 'a', state: 'greeting' })
  expect(src(drawing())).toMatch(/greeting\.webp$/)
  await pass(julianAndKat.clips.greeting!.durationMs)
  expect(src(drawing())).toMatch(/greeting\.png$/)
})

test('Maggie comes with Italian, Facundo with Spanish, Archie with English, and Kat with none', () => {
  expect(castOf({ base_language: 'pt-BR', target_language: 'it' })).toBe(julianAndMaggie)
  expect(castOf({ base_language: 'it', target_language: 'pt-BR' })).toBe(julianAndMaggie)
  expect(castOf({ base_language: 'pt-BR', target_language: 'es-AR' })).toBe(julianAndFacundo)
  expect(castOf({ base_language: 'es-AR', target_language: 'pt-BR' })).toBe(julianAndFacundo)
  expect(castOf({ base_language: 'pt-BR', target_language: 'en-GB' })).toBe(julianAndArchie)
  expect(castOf({ base_language: 'en-GB', target_language: 'pt-BR' })).toBe(julianAndArchie)
  for (const [base, target] of [['pt-BR', 'hr'], ['hr', 'pt-BR']]) {
    expect(castOf({ base_language: base, target_language: target })).toBe(julianAndKat)
  }
  const images = (cast: typeof julianAndKat) => Object.values(cast.clips).flatMap((clip) => [clip.image, clip.poster])
  expect(images(julianAndKat).every((url) => url?.startsWith('/characters/interactions/kat/'))).toBe(true)
  expect(images(julianAndMaggie).every((url) => url?.startsWith('/characters/interactions/maggie/'))).toBe(true)
  expect(images(julianAndFacundo).every((url) => url?.startsWith('/characters/interactions/facundo/'))).toBe(true)
  expect(images(julianAndArchie).every((url) => url?.startsWith('/characters/interactions/archie/'))).toBe(true)
})

test('a drawing that fails to load does not stop the rest', async () => {
  vi.stubGlobal('Image', class {})
  const { state } = await show({ id: 'a', state: 'greeting', rest: 'explaining' })
  await pass(5000)
  expect(state()).toBe('explaining')
})

test('longer texts take longer to say, in whole turns', () => {
  const clip = julianAndKat.clips.julian_talking!
  expect(sayingMs(clip, 'Bok!')).toBe(clip.durationMs)
  expect(sayingMs(clip, 'Super! Zovem se Julian. Kako se zoveš?')).toBe(clip.durationMs * 2)
  expect(sayingMs(clip, 'a'.repeat(900))).toBe(clip.durationMs * 4)
})

test('while studying they think, talk with the voice and react to the answer', () => {
  const card = { turn: 1, grade: undefined, revealed: false, speaking: false, lead: 'kat' as const, cast: julianAndKat }
  expect(studyCue(card).state).toBe('thinking')
  expect(studyCue({ ...card, speaking: true }).state).toBe('conversation')
  expect(studyCue({ ...card, speaking: true, lead: 'julian' }).state).toBe('conversation')
  expect(studyCue({ ...card, speaking: true, lead: 'maggie', cast: julianAndMaggie }).state).toBe('conversation')
  expect(studyCue({ ...card, revealed: true }).state).toBe('idle')
  expect(studyCue({ ...card, grade: 1 })).toMatchObject({ state: 'encouragement', rest: 'thinking' })
  expect(studyCue({ ...card, grade: 2 }).state).toBe('thinking')
  expect(studyCue({ ...card, grade: 4, speaking: true })).toMatchObject({ state: 'high_five', rest: 'conversation' })
})
