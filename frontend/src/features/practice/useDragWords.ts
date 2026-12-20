import { type PointerEvent, useState } from 'react'

interface Dragging {
  word: number
  x: number
  y: number
  fromX: number
  fromY: number
  moved: boolean
}

/**
 * Words to drag to a gap, marked with `data-gap`. A touch that does not move
 * puts the word in the first free gap, and so does the keyboard.
 */
export function useDragWords(put: (word: number, gap?: number) => void, locked: boolean) {
  const [dragging, setDragging] = useState<Dragging>()

  const handlers = (word: number) => ({
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (locked) return
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setDragging({ word, x: event.clientX, y: event.clientY, fromX: event.clientX, fromY: event.clientY, moved: false })
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      if (!dragging) return
      const moved = dragging.moved || Math.hypot(event.clientX - dragging.fromX, event.clientY - dragging.fromY) > 6
      setDragging({ ...dragging, x: event.clientX, y: event.clientY, moved })
    },
    onPointerUp(event: PointerEvent<HTMLButtonElement>) {
      if (!dragging) return
      setDragging(undefined)
      if (!dragging.moved) return put(dragging.word)
      const gap = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-gap]')
      if (gap) put(dragging.word, Number(gap.getAttribute('data-gap')))
    },
    onPointerCancel: () => setDragging(undefined),
    // Pointers are handled above; a click with no pointer is the keyboard.
    onClick: (event: { detail: number }) => event.detail === 0 && put(word),
  })

  return { dragging: dragging?.moved ? dragging : undefined, handlers }
}
