import type { StudyStats } from '../../api/study'
import { useTexts } from '../courses/CourseProvider'
import styles from './Streak.module.css'

/** Days in a row. Nothing is shown before the first one. */
export function Streak({ stats }: { stats: StudyStats | undefined }) {
  const t = useTexts()
  if (!stats?.streak) return null
  return (
    <p className={styles.streak}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M13 2C13.5 6 18.5 8.5 18.5 14.5A6.5 6.5 0 0 1 5.5 14.5C5.5 11.5 7 9.5 8.5 8C8.7 9.8 9.4 10.8 10.5 11.3C10.3 7.5 11 4.2 13 2Z" />
      </svg>
      <span>
        <strong>{t.streak(stats.streak)}</strong>
        {!stats.studied_today && <> {t.keepStreak}</>}
      </span>
    </p>
  )
}
