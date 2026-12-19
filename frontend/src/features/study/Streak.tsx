import type { StudyStats } from '../../api/study'
import { Icon } from '../../components/Icon'
import { useTexts } from '../courses/CourseProvider'
import styles from './Streak.module.css'

/** Days in a row. Nothing is shown before the first one. */
export function Streak({ stats }: { stats: StudyStats | undefined }) {
  const t = useTexts()
  if (!stats?.streak) return null
  return (
    <p className={styles.streak}>
      <Icon name="streak" size={2} />
      <span>
        <strong>{t.streak(stats.streak)}</strong>
        {!stats.studied_today && <> {t.keepStreak}</>}
      </span>
    </p>
  )
}
