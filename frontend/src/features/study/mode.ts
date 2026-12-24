import { useState } from 'react'

/** Read the phrase, only hear it, say it from the translation, or mix them by memory level. */
export type StudyMode = 'mixed' | 'read' | 'listen' | 'speak'

export type ConcreteMode = Exclude<StudyMode, 'mixed'>

export const studyModes: StudyMode[] = ['mixed', 'read', 'listen', 'speak']

const storageKey = 'zovemse.mode'

/** Picks the best mode for a card when the user chose mixed mode. */
export function resolveMode(mode: StudyMode, memoryLevel: number): ConcreteMode {
  if (mode !== 'mixed') return mode
  if (memoryLevel <= 0) return 'read'
  if (memoryLevel === 1) return 'listen'
  return 'speak'
}

/** The way of studying, remembered on this device. */
export function useStudyMode() {
  const [mode, setMode] = useState<StudyMode>(() => studyModes.find((m) => m === localStorage.getItem(storageKey)) ?? 'read')
  return [
    mode,
    (next: StudyMode) => {
      localStorage.setItem(storageKey, next)
      setMode(next)
    },
  ] as const
}
