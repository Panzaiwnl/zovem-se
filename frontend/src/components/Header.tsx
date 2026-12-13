import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './Header.module.css'
import { Logo } from './Logo'

export function Header({ children }: { children: ReactNode }) {
  return (
    <header className={styles.header}>
      <div>
        <Link to="/" className={styles.home}>
          <Logo />
        </Link>
        <div className={styles.actions}>{children}</div>
      </div>
    </header>
  )
}
