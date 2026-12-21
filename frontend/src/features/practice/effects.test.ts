import { beforeEach, expect, test, vi } from 'vitest'

const started: number[] = []
const resume = vi.fn(() => Promise.resolve())

class FakeContext {
  state = 'suspended'
  currentTime = 0
  destination = {}
  resume = resume
  createGain() {
    return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (next: unknown) => next }
  }
  createOscillator() {
    const tone = { type: '', frequency: { value: 0 }, connect: (next: unknown) => next, start: () => started.push(tone.frequency.value), stop() {} }
    return tone
  }
}

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  started.length = 0
  resume.mockClear()
  vi.stubGlobal('AudioContext', FakeContext)
})

test('right goes up, wrong goes down, and the end is its own tune', async () => {
  const { playEffect } = await import('./effects')
  playEffect('right')
  const right = started.splice(0)
  playEffect('wrong')
  const wrong = started.splice(0)
  playEffect('finished')
  expect(right[1]).toBeGreaterThan(right[0])
  expect(wrong[1]).toBeLessThan(wrong[0])
  expect(started.length).toBeGreaterThan(2)
  expect(resume).toHaveBeenCalled()
})

test('silent when turned off, and where the browser cannot play', async () => {
  const { playEffect } = await import('./effects')
  localStorage.setItem('zovemse.effects', 'off')
  playEffect('right')
  expect(started).toEqual([])
  localStorage.clear()
  vi.stubGlobal('AudioContext', undefined)
  expect(() => playEffect('right')).not.toThrow()
})

test('a message from a friend has its own tune, even without files', async () => {
  const { playEffect } = await import('./effects')
  playEffect('message')
  expect(started).toEqual([1175, 1568])
})
