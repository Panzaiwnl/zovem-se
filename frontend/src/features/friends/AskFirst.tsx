import { type ReactNode, useId } from 'react'
import { Button } from '../../components/Button'
import { useTexts } from '../courses/CourseProvider'
import styles from './AskFirst.module.css'

interface Props {
  question: string
  /** The button that goes ahead. */
  action: string
  /** Not ready to go ahead. */
  busy?: boolean
  /** Already on its way: too late to cancel. */
  pending?: boolean
  /** What must be chosen before going ahead. */
  children?: ReactNode
  onCancel: () => void
  onConfirm: () => void
}

/** A question in the place of the button that was pressed, before what cannot be undone at once. */
export function AskFirst({ question, action, busy, pending, children, onCancel, onConfirm }: Props) {
  const id = useId()
  const t = useTexts()
  return (
    <div role="group" aria-labelledby={id} className={styles.ask}>
      <p id={id}>{question}</p>
      {children}
      <div className={styles.actions}>
        <Button variant="quiet" autoFocus disabled={pending} onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button disabled={busy || pending} onClick={onConfirm}>
          {action}
        </Button>
      </div>
    </div>
  )
}
