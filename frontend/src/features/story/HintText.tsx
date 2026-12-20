import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { type Hints, piecesOf } from './hints'
import styles from './HintText.module.css'

interface Open {
  piece: number
  meaning: string
  sound?: string
  button: HTMLElement
}

/** A text whose words say what they mean when touched. */
export function HintText({ text, hints, onOpen }: { text: string; hints: Hints; onOpen?: () => void }) {
  const [open, setOpen] = useState<Open>()
  const tip = useRef<HTMLSpanElement>(null)

  // Over the word or, without room there, under it, and never out of the screen.
  useLayoutEffect(() => {
    if (!open || !tip.current) return
    const word = open.button.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = tip.current
    const left = Math.min(Math.max(word.left + word.width / 2 - width / 2, 8), document.documentElement.clientWidth - width - 8)
    const above = word.top > height + 16
    tip.current.style.left = `${left}px`
    tip.current.style.top = `${above ? word.top - height - 8 : word.bottom + 8}px`
  }, [open])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(undefined)
    const outside = (event: Event) => !open.button.contains(event.target as Node) && close()
    const escape = (event: KeyboardEvent) => event.key === 'Escape' && close()
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  function touch(piece: number, meaning: string, sound: string | undefined, button: HTMLElement) {
    setOpen(open?.piece === piece ? undefined : { piece, meaning, sound, button })
    onOpen?.()
  }

  return (
    <>
      {piecesOf(text, hints).map(({ text: piece, meaning, sound }, i) =>
        meaning ? (
          // Not a <button>: those never break between lines, nor keep the punctuation that follows.
          <span
            key={i}
            role="button"
            tabIndex={0}
            className={styles.word}
            aria-expanded={open?.piece === i}
            onClick={(event) => touch(i, meaning, sound, event.currentTarget)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              touch(i, meaning, sound, event.currentTarget)
            }}
          >
            {piece}
          </span>
        ) : (
          piece
        ),
      )}
      {createPortal(
        <span role="status" lang={document.documentElement.lang}>
          {open && (
            <span ref={tip} className={styles.tip}>
              <strong>{open.meaning}</strong>
              {open.sound && <span>{open.sound}</span>}
            </span>
          )}
        </span>,
        document.body,
      )}
    </>
  )
}
