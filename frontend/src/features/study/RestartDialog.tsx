import { useMutation } from '@tanstack/react-query'
import { useId, useRef } from 'react'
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

/** The restart button and its menu. */
export function RestartDialog({ deck, onRestart }: Props) {
  const t = useTexts()
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const restart = useMutation({
    mutationFn: (what: 'today' | 'deck') => (what === 'deck' && deck ? resetDeck(deck.id) : resetToday()),
    onSuccess: () => {
      dialog.current?.close()
      onRestart()
    },
  })

  return (
    <>
      <Button
        variant="quiet"
        onClick={() => {
          restart.reset()
          dialog.current?.showModal()
        }}
      >
        {t.restart}
      </Button>
      <dialog ref={dialog} aria-labelledby={id} className={styles.dialog}>
        <h2 id={id}>{t.restartTitle}</h2>
        <button type="button" disabled={restart.isPending} onClick={() => restart.mutate('today')}>
          <strong>{t.undoToday}</strong>
          <span>{t.undoTodayHelp}</span>
        </button>
        <button type="button" disabled={restart.isPending || !deck} onClick={() => restart.mutate('deck')}>
          <strong>
            {t.resetDeck}
            {deck && `: ${deck.name}`}
          </strong>
          <span>{deck ? t.resetDeckHelp : t.resetDeckChoose}</span>
        </button>
        {restart.error && <p role="alert">{errorText(t, restart.error)}</p>}
        <Button variant="quiet" onClick={() => dialog.current?.close()}>
          {t.cancel}
        </Button>
      </dialog>
    </>
  )
}
