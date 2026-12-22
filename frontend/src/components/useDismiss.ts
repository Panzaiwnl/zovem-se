import { type RefObject, useEffect } from 'react'

/** While something is open: a touch outside or Escape closes it. Escape also gives the focus back to what opened it. */
export function useDismiss(open: boolean, close: () => void, wrap: RefObject<HTMLElement>, trigger: RefObject<HTMLElement>) {
  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) close()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close, wrap, trigger])
}
