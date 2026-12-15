import { useQuery } from '@tanstack/react-query'
import { useCallback, useEffect, useId } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { type Course, fetchDecks } from '../api/decks'
import { fetchQueue, fetchStats, type StudyQueue } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Choices } from '../components/Choices'
import { CharacterInteraction } from '../features/characters/CharacterInteraction'
import { castOf } from '../features/characters/interactions'
import { useMe } from '../features/auth/useAuth'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { studyModes, useStudyMode } from '../features/study/mode'
import { postcardOf } from '../features/study/postcards'
import { RestartDialog } from '../features/study/RestartDialog'
import { Session } from '../features/study/Session'
import { useStoryProgress } from '../features/story/progress'
import { inLanguage, progressKey, seasonOf, storyFirst } from '../features/story/story'
import type { Episode } from '../features/story/types'
import { Streak } from '../features/study/Streak'
import { errorText } from '../i18n'
import styles from './StudyPage.module.css'

export function StudyPage() {
  const id = useId()
  const navigate = useNavigate()
  const { deck = 'all' } = useParams()
  const { code, course, t } = useCourse()
  const [mode, setMode] = useStudyMode()
  const story = useStoryProgress(useMe().data?.id ?? '')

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
  // A deck whose episode was not seen yet starts with an invitation to it.
  const season = seasonOf(code)
  const episode = deck === 'all' ? undefined : storyFirst(season, code, decks.data?.find((d) => d.id === deck)?.situation, story.progress)

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to="/" className={styles.back}>
          {t.backToDecks}
        </Link>
        <div className={styles.toolbar}>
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
          <RestartDialog deck={decks.data?.find((d) => d.id === deck)} onRestart={reload} />
        </div>

        {season && episode && course ? (
          <StoryFirst
            episode={episode}
            course={course}
            onSkip={() => story.update(progressKey(season, code, episode), { skipped: true })}
          />
        ) : (
          <>
        {(queue.isPending || decks.isPending) && <p role="status">{t.loading}</p>}
        {queue.error && (
          <div role="alert" className={styles.error}>
            <p>{errorText(t, queue.error)}</p>
            <Button onClick={reload}>{t.retry}</Button>
          </div>
        )}
        {queue.data &&
          !queue.error &&
          !decks.isPending &&
          (queue.data.cards.length > 0 ? (
            <>
              <div className={styles.mode}>
                <Choices
                  legend={t.studyMode}
                  value={mode}
                  options={studyModes.map((m) => ({ value: m, label: t.modes[m] }))}
                  onChange={setMode}
                />
              </div>
              <Session key={`${deck} ${queue.dataUpdatedAt}`} queue={queue.data} decks={decks.data} mode={mode} onFinish={reload} />
            </>
          ) : (
            <Done queue={queue.data} onDue={reload} />
          ))}
          </>
        )}
      </main>
    </>
  )
}

/** The story comes before the cards, but who wants only the cards can go on. */
function StoryFirst({ episode, course, onSkip }: { episode: Episode; course: Course; onSkip: () => void }) {
  const t = useTexts()
  return (
    <section className={styles.storyFirst}>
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
      <div className={styles.storyActions}>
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

function Done({ queue, onDue }: { queue: StudyQueue; onDue: () => void }) {
  const t = useTexts()
  const { course } = useCourse()
  const postcard = postcardOf(course?.target_language, new Date())
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats }).data
  const next = queue.next_due_at ? new Date(queue.next_due_at) : null

  // Cards coming back within the hour show up by themselves.
  const wait = next ? next.getTime() - Date.now() : Infinity
  useEffect(() => {
    if (wait > 3_600_000) return
    const timer = setTimeout(onDue, Math.max(wait, 0) + 1000)
    return () => clearTimeout(timer)
  }, [wait, onDue])

  return (
    <section className={styles.done}>
      {postcard ? (
        <img src={postcard} alt="" className={styles.postcard} />
      ) : (
        <CharacterInteraction cast={castOf(course)} cue={{ id: 'done', state: 'high_five', rest: 'idle' }} className={styles.companions} />
      )}
      <h1>{t.doneTitle}</h1>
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
      <Link to="/" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
        {t.backToDecks}
      </Link>
    </section>
  )
}
