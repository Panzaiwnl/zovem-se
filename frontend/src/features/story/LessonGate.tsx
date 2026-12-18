import { Link } from 'react-router-dom'
import type { Course } from '../../api/decks'
import { Button } from '../../components/Button'
import buttonStyles from '../../components/Button.module.css'
import { CharacterInteraction } from '../characters/CharacterInteraction'
import { castOf } from '../characters/interactions'
import { useTexts } from '../courses/CourseProvider'
import { inLanguage } from './story'
import type { Episode } from './types'
import styles from './LessonGate.module.css'

/** A lesson starts with its episode, but who wants only the exercises can go on. */
export function StoryFirst({ episode, course, onSkip }: { episode: Episode; course: Course; onSkip: () => void }) {
  const t = useTexts()
  return (
    <section className={styles.box}>
      {episode.picture ? (
        <img src={episode.picture.image} alt="" className={styles.postcard} />
      ) : (
        <CharacterInteraction cast={castOf(course)} cue={{ id: 'story', state: 'greeting', rest: 'idle' }} className={styles.companions} />
      )}
      <p className={styles.kicker}>{t.story.mode}</p>
      <h1>{t.story.before}</h1>
      <h2>
        {t.story.episode(episode.number)}: {inLanguage(episode.title, course.base_language)}
      </h2>
      <p>{t.story.beforeText}</p>
      <div className={styles.actions}>
        <Link to={`/historia/${episode.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
          {t.story.watch}
        </Link>
        <Button variant="quiet" onClick={onSkip}>
          {t.story.skip}
        </Button>
      </div>
    </section>
  )
}

/** The cards of an official deck come up to be reviewed only after its lesson. */
export function LessonFirst({ deck, name }: { deck: string; name: string }) {
  const t = useTexts()
  return (
    <section className={styles.box}>
      <h1>{t.practice.lesson(name)}</h1>
      <p>{t.practice.lessonFirst}</p>
      <div className={styles.actions}>
        <Link to={`/treinar/${deck}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
          {t.practice.lessonStart}
        </Link>
      </div>
    </section>
  )
}
