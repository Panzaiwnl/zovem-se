import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchStats } from '../api/study'
import { useCourse } from '../features/courses/CourseProvider'
import { CourseMenu } from '../features/courses/CourseMenu'
import { useMe } from '../features/auth/useAuth'
import { MessagesMenu } from '../features/friends/MessagesMenu'
import { ProfileMenu } from '../features/profile/ProfileMenu'
import { levelOf, xpOf } from '../features/progress/progress'
import { useRewardSound } from '../features/progress/useRewardSound'
import styles from './AccountHeader.module.css'
import { Header } from './Header'
import { Icon } from './Icon'

export function AccountHeader() {
  const { data: me } = useMe()
  return (
    <Header>
      <Standing />
      <CourseMenu />
      {me?.letter && (
        <Link to="/za-tebe" className={styles.letter} aria-label="Za tebe" lang="hr">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M12 20C6 15.5 3 12 3 8.2C3 5.5 5 3.7 7.4 3.7C9.4 3.7 11.2 4.8 12 6.6C12.8 4.8 14.6 3.7 16.6 3.7C19 3.7 21 5.5 21 8.2C21 12 18 15.5 12 20Z" />
          </svg>
        </Link>
      )}
      <MessagesMenu />
      <ProfileMenu />
    </Header>
  )
}

/** Days in a row and level, on every screen. The flame is out until something is done today. */
function Standing() {
  const { t, code } = useCourse()
  const { data: me } = useMe()
  const { data: stats } = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  useRewardSound(stats, code)
  if (!stats || !me) return null
  const { level } = levelOf(xpOf(stats))
  const label = [stats.streak > 0 && t.streak(stats.streak), t.progress.level(level)].filter(Boolean).join(' · ')
  return (
    <Link to="/perfil" className={styles.standing} aria-label={`${t.menu.profile}: ${label}`} title={label}>
      <span data-out={!stats.studied_today || undefined}>
        <Icon name="streak" size={1.75} /> {stats.streak}
      </span>
      <span className={styles.level}>
        <Icon name="level" size={1.75} /> {level}
      </span>
    </Link>
  )
}
