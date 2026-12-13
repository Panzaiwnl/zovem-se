import { useMutation } from '@tanstack/react-query'
import { useId, useRef, useState } from 'react'
import { resetDeck, resetToday } from '../../api/study'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import { useTexts } from '../courses/CourseProvider'
import styles from './RestartDialog.module.css'

interface Props {
  /** Undefined when studying every deck at once. */
  deck: { id: string; name: string } | undefined
  onRestart: () => void
}

/** The restart button and its menu. Nothing is erased before a second click. */
export function RestartDialog({ deck, onRestart }: Props) {
  const t = useTexts()
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [chosen, setChosen] = useState<'today' | 'deck'>()
  const restart = useMutation({
    mutationFn: (what: 'today' | 'deck') => (what === 'deck' && deck ? resetDeck(deck.id) : resetToday()),
    onSuccess: () => {
      dialog.current?.close()
      onRestart()
    },
  })

  const resetsDeck = chosen === 'deck' && deck !== undefined
  return (
    <>
      <Button
        variant="quiet"
        onClick={() => {
          restart.reset()
          setChosen(undefined)
          dialog.current?.showModal()
        }}
      >
        {t.restart}
      </Button>
      <dialog ref={dialog} aria-labelledby={id} className={styles.dialog}>
        {chosen ? (
          <div key="confirm" className={styles.confirm}>
            <h2 id={id}>{resetsDeck ? t.confirmResetDeck(deck.name) : t.confirmUndoToday}</h2>
            <p>{resetsDeck ? t.confirmResetDeckHelp : t.confirmUndoTodayHelp}</p>
            {restart.error && <p role="alert">{errorText(t, restart.error)}</p>}
            <div className={styles.actions}>
              {/* The safe choice gets the focus, so Enter never erases by accident. */}
              <Button variant="quiet" autoFocus onClick={() => dialog.current?.close()}>
                {t.cancel}
              </Button>
              <Button disabled={restart.isPending} onClick={() => restart.mutate(chosen)}>
                {resetsDeck ? t.reset : t.undo}
              </Button>
            </div>
          </div>
        ) : (
          <div key="menu" className={styles.menu}>
            <h2 id={id}>{t.restartTitle}</h2>
            <button type="button" className={styles.option} onClick={() => setChosen('today')}>
              <strong>{t.undoToday}</strong>
              <span>{t.undoTodayHelp}</span>
            </button>
            <button type="button" className={styles.option} disabled={!deck} onClick={() => setChosen('deck')}>
              <strong>
                {t.resetDeck}
                {deck && `: ${deck.name}`}
              </strong>
              <span>{deck ? t.resetDeckHelp : t.resetDeckChoose}</span>
            </button>
            <Button variant="quiet" onClick={() => dialog.current?.close()}>
              {t.cancel}
            </Button>
          </div>
        )}
      </dialog>
    </>
  )
}
