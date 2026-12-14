import { Link } from 'react-router-dom'
import buttonStyles from '../../components/Button.module.css'
import { useMe } from '../auth/useAuth'
import { useCourse } from '../courses/CourseProvider'
import { useStoryProgress } from './progress'
import { inLanguage, progressKey, seasonOf } from './story'
import type { Episode } from './types'
import styles from './StoryCard.module.css'

/** The way into the story from home. Courses without one show nothing. */
export function StoryCard() {
  const { code, course, t } = useCourse()
  const { progress } = useStoryProgress(useMe().data?.id ?? '')
  const season = seasonOf(code)
  // The one to play now, or the last one to see again.
  // Each course of a season keeps its own place.
  const of = (e: Episode) => (season ? progress[progressKey(season, code, e)] : undefined)
  const episode = season?.episodes.find((e) => !of(e)?.finished) ?? season?.episodes.at(-1)
  if (!season || !episode || !course) return null
  const { step, finished } = of(episode) ?? {}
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
