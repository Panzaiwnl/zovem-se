import { useState } from 'react'

export interface EpisodeProgress {
  /** Where the person stopped. */
  step?: string
  finished?: boolean
  /** Questions that already counted for the cards. */
  answered?: string[]
  /** The person chose to go to the cards without the story. */
  skipped?: boolean
}

type Progress = Record<string, EpisodeProgress>

const keyOf = (user: string) => `zovemse.story.${user}`

function load(user: string): Progress {
  try {
    return JSON.parse(localStorage.getItem(keyOf(user)) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

/** Progress in the story, kept on this device for each account. */
export function useStoryProgress(user: string) {
  const [progress, setProgress] = useState(() => load(user))
  const [loadedFor, setLoadedFor] = useState(user)
  if (loadedFor !== user) {
    setLoadedFor(user)
    setProgress(load(user))
  }
  return {
    progress,
    update: (episode: string, changes: EpisodeProgress) => {
      // Read again: two changes may come together, or from another tab.
      const saved = load(user)
      const next = { ...saved, [episode]: { ...saved[episode], ...changes } }
      localStorage.setItem(keyOf(user), JSON.stringify(next))
      setProgress(next)
    },
  }
}
