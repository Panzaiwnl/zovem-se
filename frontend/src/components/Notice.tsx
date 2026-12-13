import type { ReactNode } from 'react'
import { Button } from './Button'
import styles from './Notice.module.css'

interface Props {
  children: ReactNode
  action?: { label: string; onClick: () => void }
}

/** Full screen message for loading and connection problems. */
export function Notice({ children, action }: Props) {
  return (
    <main className={styles.notice}>
      <p role="status">{children}</p>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </main>
  )
}
