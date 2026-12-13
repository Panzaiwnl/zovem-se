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
      <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
        {t.logout}
      </Button>
    </Header>
  )
}
