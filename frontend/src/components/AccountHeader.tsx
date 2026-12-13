import { Link } from 'react-router-dom'
import { useTexts } from '../features/courses/CourseProvider'
import { useLogout, useMe } from '../features/auth/useAuth'
import styles from './AccountHeader.module.css'
import { Button } from './Button'
import { Header } from './Header'

export function AccountHeader() {
  const t = useTexts()
  const { data: me } = useMe()
  const logout = useLogout()
  return (
    <Header>
      <span className={styles.email}>{me?.email}</span>
      <Link to="/configuracoes" className={styles.settings} aria-label={t.settings} title={t.settings}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M4 7h8M18 7h2M4 17h2M12 17h8" />
          <circle cx="15" cy="7" r="3" />
          <circle cx="9" cy="17" r="3" />
        </svg>
      </Link>
      <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
        {t.logout}
      </Button>
    </Header>
  )
}
