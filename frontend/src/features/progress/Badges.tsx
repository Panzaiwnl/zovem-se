import type { StudyStats } from '../../api/study'
import { Icon } from '../../components/Icon'
import { useMe } from '../auth/useAuth'
import { useTexts } from '../courses/CourseProvider'
import { useStoryProgress } from '../story/progress'
import styles from './Badges.module.css'
import { badgesOf, useDailyGoal } from './progress'

/** The medals, earned and still to earn. */
export function Badges({ stats }: { stats: StudyStats }) {
  const p = useTexts().progress
  const { goal } = useDailyGoal()
  const { progress } = useStoryProgress(useMe().data?.id ?? '')
  const episodes = Object.values(progress).filter((e) => e.finished).length
  return (
    <ul className={styles.badges}>
      {badgesOf(stats, episodes, goal).map((badge) => {
        const [name, how] = p.badge[badge.id]
        return (
          <li key={badge.id} data-earned={badge.earned}>
            <Icon name={badge.id} size={3.5} className={styles.medal} />
            <span>
              <strong>{name}</strong>
              <span>{how}</span>
              {!badge.earned && <progress value={badge.progress} max={1} aria-hidden="true" />}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
