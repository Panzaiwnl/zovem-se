import { useId } from 'react'
import { Button } from '../../components/Button'
import { useTexts } from '../courses/CourseProvider'
import styles from './AskFirst.module.css'

interface Props {
  question: string
  /** The button that goes ahead. */
  action: string
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
}

/** A question in the place of the button that was pressed, before what cannot be undone at once. */
export function AskFirst({ question, action, busy, onCancel, onConfirm }: Props) {
  const id = useId()
  const t = useTexts()
  return (
    <div role="group" aria-labelledby={id} className={styles.ask}>
      <p id={id}>{question}</p>
      <div className={styles.actions}>
        <Button variant="quiet" autoFocus onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button disabled={busy} onClick={onConfirm}>
          {action}
        </Button>
      </div>
    </div>
  )
}
