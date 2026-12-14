import { useState } from 'react'

/** Read the phrase, only hear it, or say it from the translation. */
export type StudyMode = 'read' | 'listen' | 'speak'

export const studyModes: StudyMode[] = ['read', 'listen', 'speak']

const storageKey = 'zovemse.mode'

/** The way of studying, remembered on this device. */
export function useStudyMode() {
  const [mode, setMode] = useState(() => studyModes.find((m) => m === localStorage.getItem(storageKey)) ?? 'read')
  return [
    mode,
    (next: StudyMode) => {
      localStorage.setItem(storageKey, next)
      setMode(next)
    },
  ] as const
}
