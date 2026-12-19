import { Link } from 'react-router-dom'
import { useTexts } from '../features/courses/CourseProvider'
import { CourseMenu } from '../features/courses/CourseMenu'
import { useLogout, useMe } from '../features/auth/useAuth'
import styles from './AccountHeader.module.css'
import { Button } from './Button'
import { Header } from './Header'
import { Icon } from './Icon'

export function AccountHeader() {
  const t = useTexts()
  const { data: me } = useMe()
  const logout = useLogout()
  return (
    <Header>
      <CourseMenu />
      {me?.letter && (
        <Link to="/za-tebe" className={styles.letter} aria-label="Za tebe" lang="hr">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M12 20C6 15.5 3 12 3 8.2C3 5.5 5 3.7 7.4 3.7C9.4 3.7 11.2 4.8 12 6.6C12.8 4.8 14.6 3.7 16.6 3.7C19 3.7 21 5.5 21 8.2C21 12 18 15.5 12 20Z" />
          </svg>
        </Link>
      )}
      <Link to="/configuracoes" className={styles.settings} aria-label={t.settings} title={t.settings}>
        <Icon name="settings" />
      </Link>
      {/* On phones there is no room: leaving is in the settings. */}
      <span className={styles.logout}>
        <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
          <Icon name="logout" size={1.5} /> {t.logout}
        </Button>
      </span>
    </Header>
  )
}
