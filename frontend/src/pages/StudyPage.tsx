import { useQuery } from '@tanstack/react-query'
import { type ReactNode, useCallback, useEffect, useId } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { fetchQueue, fetchStats, type StudyQueue } from '../api/study'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Choices } from '../components/Choices'
import { castOf } from '../features/characters/interactions'
import { useLead } from '../features/characters/useLead'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { Foot, Paper, RoundContext, RoundTop, Scene, Stage } from '../features/practice/Scene'
import { studyModes, useStudyMode } from '../features/study/mode'
import { postcardOf } from '../features/study/postcards'
import { Session } from '../features/study/Session'
import { LessonFirst } from '../features/story/LessonGate'
import { castPoses } from '../features/story/story'
import { StoryScene } from '../features/story/StoryScene'
import { lessonOver } from '../features/path/stop'
import { Streak } from '../features/study/Streak'
import { errorText } from '../i18n'
import styles from './StudyPage.module.css'

export function StudyPage() {
  const id = useId()
  const navigate = useNavigate()
  const { deck = 'all' } = useParams()
  const { code, course, t } = useCourse()
  const who = useLead(course?.target_language)
  const [mode, setMode] = useStudyMode()

  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code), staleTime: Infinity })
  // Loaded once per session: refreshing halfway would shuffle the cards.
  const queue = useQuery({
    queryKey: ['account', 'queue', code, deck],
    queryFn: () => fetchQueue(deck),
    staleTime: Infinity,
    gcTime: 0,
  })
  const { refetch } = queue
  const reload = useCallback(() => void refetch(), [refetch])
  // An official deck whose lesson is still ahead sends there first: its cards come after it.
  const chosen = deck === 'all' ? undefined : decks.data?.find((d) => d.id === deck)
  const lessonAhead = chosen?.official && !lessonOver(chosen) && queue.data?.cards.length === 0

  const top = <RoundTop back="/" backLabel={t.backToDecks} />
  const chooseDeck = (
    <div className={styles.deck}>
      <label htmlFor={id}>{t.deck}</label>
      <select
        id={id}
        value={deck}
        onChange={(e) => navigate(e.target.value === 'all' ? '/estudar' : `/estudar/${e.target.value}`, { replace: true })}
      >
        <option value="all">{t.allDecks}</option>
        {decks.data?.map((d) => (
          <option key={d.id} value={d.id}>
            {d.name}
          </option>
        ))}
      </select>
    </div>
  )

  if (chosen && lessonAhead)
    return (
      <LessonFirst top={top} deck={chosen.id} name={chosen.name} lang={course?.target_language}>
        {chooseDeck}
      </LessonFirst>
    )

  if (queue.error || !queue.data || decks.isPending)
    return (
      <Stage>
        <RoundContext.Provider value={{ who, title: '', top }}>
          <Scene pose={queue.error ? 'incentivo' : 'estudar'}>
            {queue.error ? <p role="alert">{errorText(t, queue.error)}</p> : <p role="status">{t.loading}</p>}
          </Scene>
          <Paper>{queue.error && chooseDeck}</Paper>
          {queue.error && (
            <Foot>
              <Button onClick={reload}>{t.retry}</Button>
            </Foot>
          )}
        </RoundContext.Provider>
      </Stage>
    )

  if (queue.data.cards.length === 0)
    return (
      <Done queue={queue.data} top={top} onDue={reload}>
        {chooseDeck}
      </Done>
    )

  return (
    <Session
      key={`${deck} ${queue.dataUpdatedAt}`}
      queue={queue.data}
      decks={decks.data}
      mode={mode}
      settings={
        <>
          <div className={styles.mode}>
            <Choices
              legend={t.studyMode}
              value={mode}
              options={studyModes.map((m) => ({ value: m, label: t.modes[m] }))}
              onChange={setMode}
            />
          </div>
          {chooseDeck}
        </>
      }
      onFinish={reload}
    />
  )
}

interface DoneProps {
  queue: StudyQueue
  top: ReactNode
  onDue: () => void
  /** To review another deck. */
  children: ReactNode
}

function Done({ queue, top, onDue, children }: DoneProps) {
  const t = useTexts()
  const { course } = useCourse()
  const postcard = postcardOf(course?.target_language, new Date())
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats }).data
  const next = queue.next_due_at ? new Date(queue.next_due_at) : null

  // Cards coming back within the hour show up by themselves.
  useEffect(() => {
    if (!queue.next_due_at) return
    const wait = new Date(queue.next_due_at).getTime() - Date.now()
    if (wait > 3_600_000) return
    const timer = setTimeout(onDue, Math.max(wait, 0) + 1000)
    return () => clearTimeout(timer)
  }, [queue.next_due_at, onDue])

  return (
    <Stage>
      <StoryScene
        top={top}
        heading={<h1 className={styles.title}>{t.doneTitle}</h1>}
        cast={castPoses(castOf(course), 'comemoracao', 'comemoracao')}
        low
        picture={postcard ? { image: postcard } : undefined}
      />
      <Paper>
        <div className={styles.summary}>
          <Streak stats={stats} />
          {stats && stats.answers_today > 0 && <p>{t.daySummary(stats.answers_today, stats.right_today)}</p>}
          <p>{t.nothingToReview}</p>
          {next && (
            <p>
              {t.nextReview(
                next.toLocaleString(t.lang, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              )}
            </p>
          )}
        </div>
        {children}
      </Paper>
      <Foot>
        <Link to="/" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
          {t.backToDecks}
        </Link>
      </Foot>
    </Stage>
  )
}
