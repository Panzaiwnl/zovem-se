import { Link } from 'react-router-dom'
import { useTexts } from '../features/courses/CourseProvider'
import { CourseMenu } from '../features/courses/CourseMenu'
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
      <CourseMenu />
      {me?.letter && (
        <Link to="/za-tebe" className={styles.letter} aria-label="Za tebe" lang="hr">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M12 20C6 15.5 3 12 3 8.2C3 5.5 5 3.7 7.4 3.7C9.4 3.7 11.2 4.8 12 6.6C12.8 4.8 14.6 3.7 16.6 3.7C19 3.7 21 5.5 21 8.2C21 12 18 15.5 12 20Z" />
          </svg>
        </Link>
      )}
      <Link to="/configuracoes" className={styles.settings} aria-label={t.settings} title={t.settings}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path d="M4 7h8M18 7h2M4 17h2M12 17h8" />
          <circle cx="15" cy="7" r="3" />
          <circle cx="9" cy="17" r="3" />
        </svg>
      </Link>
      {/* On phones there is no room: leaving is in the settings. */}
      <span className={styles.logout}>
        <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
          {t.logout}
        </Button>
      </span>
    </Header>
  )
}
