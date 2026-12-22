import { type FocusEvent, useRef } from 'react'

/** Remembers where a field was left, to put the next emoji there. */
export function useCaret() {
  const field = useRef<HTMLTextAreaElement>(null)
  const caret = useRef({ start: 0, end: 0 })

  function keep() {
    if (field.current) caret.current = { start: field.current.selectionStart, end: field.current.selectionEnd }
  }

  return {
    field,
    onBlur: keep,
    // Emoji put in meanwhile moved it.
    onFocus: (event: FocusEvent<HTMLTextAreaElement>) => event.target.setSelectionRange(caret.current.start, caret.current.end),
    reset: () => {
      caret.current = { start: 0, end: 0 }
    },
    /** The text with the emoji. The field does not get the focus: on a phone, that would open the keyboard over the emoji. */
    put: (text: string, emoji: string) => {
      if (document.activeElement === field.current) keep()
      const { start, end } = caret.current
      caret.current = { start: start + emoji.length, end: start + emoji.length }
      return text.slice(0, start) + emoji + text.slice(end)
    },
  }
}
