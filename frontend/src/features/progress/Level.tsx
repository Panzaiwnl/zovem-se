import { Link } from 'react-router-dom'
import type { StudyStats } from '../../api/study'
import { Icon } from '../../components/Icon'
import { useTexts } from '../courses/CourseProvider'
import styles from './Level.module.css'
import { levelOf, useDailyGoal, xpOf } from './progress'

/** Level and today's goal, in short, on the home page. */
export function LevelSummary({ stats }: { stats: StudyStats | undefined }) {
  const t = useTexts().progress
  const [goal] = useDailyGoal()
  if (!stats) return null
  const { level, into, needed } = levelOf(xpOf(stats))
  const met = stats.answers_today >= goal
  return (
    <div className={styles.summary}>
      <p className={styles.level}>
        <Icon name="level" size={2} /> <strong>{t.level(level)}</strong> <span>{t.toNext(needed - into)}</span>
      </p>
      <h3 className={styles.goal}>
        <Icon name="goal" size={2} /> {t.goal}
      </h3>
      <progress value={Math.min(stats.answers_today, goal)} max={goal} aria-label={t.goal} />
      <p>{met ? t.goalMet : t.goalAnswers(stats.answers_today, goal)}</p>
      <Link to="/progresso">{t.see}</Link>
    </div>
  )
}
