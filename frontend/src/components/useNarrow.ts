import { useSyncExternalStore } from 'react'

/** The width of a phone, where the menu has no room for everything. */
const phone = () => window.matchMedia?.('(max-width: 699.98px)')

function subscribe(onChange: () => void) {
  const query = phone()
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}

export const useNarrow = () => useSyncExternalStore(subscribe, () => phone()?.matches ?? false)
