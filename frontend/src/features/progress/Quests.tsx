import type { StudyStats } from '../../api/study'
import { Icon } from '../../components/Icon'
import { useTexts } from '../courses/CourseProvider'
import { type QuestId, questsOf } from './progress'
import styles from './Quests.module.css'

const icons: Record<QuestId, string> = { round: 'practice', run: 'goal-met', review: 'read' }

/** The quests of the day, each with its bar. They start over every day. */
export function Quests({ stats, waiting }: { stats: StudyStats; waiting: number }) {
  const t = useTexts().progress
  return (
    <ul className={styles.quests}>
      {questsOf(stats, waiting).map(({ id, done, target }) => {
        const name = t.quest[id](target)
        const over = done >= target
        return (
          <li key={id} data-done={over || undefined}>
            <Icon name={over ? 'done' : icons[id]} size={2.5} />
            <div>
              <p>{name}</p>
              <progress value={done} max={target} aria-label={name} />
            </div>
            <span className={styles.count}>{over ? t.questDone : `${done}/${target}`}</span>
          </li>
        )
      })}
    </ul>
  )
}
