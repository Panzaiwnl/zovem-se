import { Link } from 'react-router-dom'
import buttonStyles from '../../components/Button.module.css'
import { useMe } from '../auth/useAuth'
import { useCourse } from '../courses/CourseProvider'
import { useStoryProgress } from './progress'
import { inLanguage } from './story'
import { useSeason } from './useSeason'
import styles from './StoryCard.module.css'

/** The way into the story from home. Courses without one show nothing. */
export function StoryCard() {
  const { code, course, t } = useCourse()
  const { progress } = useStoryProgress(useMe().data?.id ?? '')
  const { season, isPending } = useSeason(code)
  // The one to play now, or the last one to see again.
  const episode = season?.episodes.find((e) => !progress[e.id]?.finished) ?? season?.episodes.at(-1)
  if (!season || !episode || !course || isPending) return null
  const { step, finished } = progress[episode.id] ?? {}
  return (
    <section className={styles.card}>
      <div>
        <h2>{t.story.mode}</h2>
        <p className={styles.season}>{inLanguage(season.title, course.base_language)}</p>
        <p className={styles.episode}>
          {t.story.episode(episode.number)}: {inLanguage(episode.title, course.base_language)}
          {finished && ` (${t.story.finished})`}
        </p>
      </div>
      <Link to={`/historia/${episode.id}`} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
        {step ? t.story.resume : finished ? t.story.replay : t.story.start}
      </Link>
    </section>
  )
}
