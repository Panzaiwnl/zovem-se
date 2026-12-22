import { onTestFinished, vi } from 'vitest'

/** For the tests where something breaks on purpose: otherwise the error also fills the terminal. */
export function expectErrors() {
  const seen = vi.fn((event: ErrorEvent) => event.preventDefault())
  window.addEventListener('error', seen)
  onTestFinished(() => window.removeEventListener('error', seen))
  return seen
}
