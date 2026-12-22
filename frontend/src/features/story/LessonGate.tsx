import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Course } from '../../api/decks'
import { Button } from '../../components/Button'
import buttonStyles from '../../components/Button.module.css'
import { castOf } from '../characters/interactions'
import { useTexts } from '../courses/CourseProvider'
import { Foot, Paper, RoundContext, Scene, Stage } from '../practice/Scene'
import { useLead } from '../characters/useLead'
import styles from './LessonGate.module.css'
import { castPoses, inLanguage } from './story'
import { StoryScene } from './StoryScene'
import type { Episode, Season } from './types'

interface StoryFirstProps {
  /** The way out. */
  top: ReactNode
  season: Season
  episode: Episode
  course: Course
  onSkip: () => void
}

/** A lesson starts with its episode, but who wants only the exercises can go on. */
export function StoryFirst({ top, season, episode, course, onSkip }: StoryFirstProps) {
  const t = useTexts()
  return (
    <Stage>
      <StoryScene
        top={top}
        heading={
          <>
            <h2>
              {t.story.episode(episode.number)}: {inLanguage(episode.title, course.base_language)}
            </h2>
            <p>
              {inLanguage(season.title, course.base_language)}
              {episode.place && ` · ${episode.place}`}
            </p>
          </>
        }
        cast={castPoses(castOf(course), 'ouvindo', 'falar')}
        low
        picture={episode.picture}
      />
      <Paper>
        <h1 className={styles.title}>{t.story.before}</h1>
        <p className={styles.text}>{t.story.beforeText}</p>
      </Paper>
      <Foot>
        <Link to={`/historia/${episode.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
          {t.story.watch}
        </Link>
        <Button variant="quiet" onClick={onSkip}>
          {t.story.skip}
        </Button>
      </Foot>
    </Stage>
  )
}

interface LessonFirstProps {
  top: ReactNode
  deck: string
  name: string
  /** Language of the cards. */
  lang: string | undefined
  /** To review another deck instead. */
  children?: ReactNode
}

/** The cards of an official deck come up to be reviewed only after its lesson. */
export function LessonFirst({ top, deck, name, lang, children }: LessonFirstProps) {
  const t = useTexts()
  const who = useLead(lang)
  return (
    <Stage>
      <RoundContext.Provider value={{ who, title: '', top }}>
        <Scene pose="estudar">
          <h1 className={styles.title}>{t.practice.lesson(name)}</h1>
        </Scene>
        <Paper>
          <p className={styles.text}>{t.practice.lessonFirst}</p>
          {children}
        </Paper>
        <Foot>
          <Link to={`/treinar/${deck}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
            {t.practice.lessonStart}
          </Link>
        </Foot>
      </RoundContext.Provider>
    </Stage>
  )
}
