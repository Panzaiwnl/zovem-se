import { useSyncExternalStore } from 'react'

const storageKey = 'zovemse.motion'
const listeners = new Set<() => void>()

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')

function subscribe(listener: () => void) {
  const query = reduced()
  listeners.add(listener)
  query?.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    query?.removeEventListener('change', listener)
  }
}

const isChosen = () => localStorage.getItem(storageKey) !== 'off'

/** Whether the person wants the characters to move, remembered on this device. */
export function useMotionSetting() {
  const on = useSyncExternalStore(subscribe, isChosen)
  return [
    on,
    (next: boolean) => {
      if (next) localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, 'off')
      for (const listener of listeners) listener()
    },
  ] as const
}

/** The setting of the system to reduce motion always wins. */
export const useMotion = () => useSyncExternalStore(subscribe, () => isChosen() && !reduced()?.matches)
