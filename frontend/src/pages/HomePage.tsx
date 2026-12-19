import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { fetchQueue, fetchStats } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import buttonStyles from '../components/Button.module.css'
import { CityPattern } from '../components/CityPattern'
import { headers } from '../features/characters/art'
import { Solo } from '../features/characters/Character'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { useLead } from '../features/characters/useLead'
import { useCourse } from '../features/courses/CourseProvider'
import { tipsOf } from '../features/culture/tips'
import { useMe } from '../features/auth/useAuth'
import { nextStep } from '../features/path/next'
import { Path } from '../features/path/Path'
import { studyModes, useStudyMode } from '../features/study/mode'
import { LevelSummary } from '../features/progress/Level'
import { useDailyGoal } from '../features/progress/progress'
import { useStoryProgress } from '../features/story/progress'
import { inLanguage, seasonOf } from '../features/story/story'
import { Streak } from '../features/study/Streak'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './HomePage.module.css'

export function HomePage() {
  const navigate = useNavigate()
  const { code, course, isSaving, t } = useCourse()
  // Whoever speaks the language learned waits in the city.
  const lead = useLead(course?.target_language)
  const art = course && headers[lead]
  const voice = useVoiceSettings()
  const speaker = useSpeaker(course?.target_language ?? '')
  const [, setMode] = useStudyMode()
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code) })
  // The server only knows the new course after saving it.
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })

  const [goal] = useDailyGoal()
  const fresh = today.data?.cards.filter((c) => c.new).length ?? 0
  const due = (today.data?.cards.length ?? 0) - fresh
  // Reviews come first. New cards come from finished lessons; only as many as the daily goal are counted.
  const tasks = due > 0 ? t.toReview(due) : fresh > 0 ? t.newCards(Math.min(fresh, goal)) : ''
  const done = today.data !== undefined && !tasks
  // One button for the one thing to do now.
  const story = useStoryProgress(useMe().data?.id ?? '')
  const next = decks.data && today.data ? nextStep(decks.data.filter((d) => d.official !== false), seasonOf(code), code, story.progress, due) : undefined
  const go =
    next?.kind === 'review'
      ? { to: '/estudar', label: t.home.reviewNow(next.count) }
      : next?.kind === 'episode'
        ? { to: `/historia/${next.episode.id}`, label: t.home.watch(next.episode.number), title: next.episode.title }
        : next?.kind === 'deck'
          ? { to: `/treinar/${next.deck.id}`, label: t.home.learn(next.deck.name) }
          : undefined

  const seen = decks.data?.reduce((sum, deck) => sum + deck.seen_count, 0) ?? 0
  const total = decks.data?.reduce((sum, deck) => sum + deck.card_count, 0) ?? 0
  const official = decks.data?.filter((deck) => deck.official !== false) ?? []
  const own = decks.data?.filter((deck) => deck.official === false) ?? []
  const sample = course?.sample

  return (
    <div className={styles.page}>
      <AccountHeader />
      <main>
        <section className={styles.hero} data-art={art && lead}>
          {art ? <img src={art} alt="" className={styles.art} /> : <span className={styles.photo} aria-hidden="true" />}
          <div className={styles.inside}>
            <div className={styles.today}>
              <h1>{course?.name}</h1>
              <p className={styles.tasks}>{today.data && (done ? t.todayDone : `${t.today}: ${tasks}`)}</p>
              <div className={styles.actions}>
                {go && (
                  <Link to={go.to} className={`${buttonStyles.button} ${buttonStyles.primary} ${styles.go}`}>
                    {go.label}
                  </Link>
                )}
                {next?.kind !== 'review' && (
                  <Link to="/estudar" className={go ? styles.all : `${buttonStyles.button} ${buttonStyles.quiet} ${styles.go}`}>
                    {t.studyAll}
                  </Link>
                )}
              </div>
              {go?.title && course && <p className={styles.episode}>{inLanguage(go.title, course.base_language)}</p>}
            </div>
            {course && (
              <div className={styles.stage}>
                {sample && (
                  <div className={styles.says}>
                    <DialogueBubble
                      speaker={lead}
                      text={sample.front}
                      lang={course.target_language}
                      translation={sample.translation}
                    />
                    <SpeakButton phrase={sample.front} onClick={() => void speaker.read(sample, voice.rate)} />
                  </div>
                )}
                {!art && <Solo key={lead} id={lead} className={styles.character} />}
              </div>
            )}
          </div>
          <div className={styles.strip} aria-hidden="true">
            <CityPattern className={styles.pattern} />
          </div>
        </section>

        <div className={styles.body}>
          <section aria-busy={isSaving || decks.isPending} className={styles.trail}>
            <h2>{t.home.path}</h2>
            {decks.isPending && <p role="status">{t.loading}</p>}
            {decks.error && <p role="alert">{errorText(t, decks.error)}</p>}
            {official.length > 0 && <Path decks={official} lead={lead} />}
          </section>

          <aside className={styles.side}>
            {(total > 0 || Boolean(stats.data?.streak)) && (
              <section className={styles.soFar}>
                <Streak stats={stats.data} />
                <LevelSummary stats={stats.data} />
                {total > 0 && (
                  <div className={styles.progress}>
                    <h3>{course?.name}</h3>
                    <progress value={seen} max={total} aria-hidden="true" />
                    <p>{t.seenCards(seen, total)}</p>
                  </div>
                )}
              </section>
            )}

            <section>
              <h2>{t.studyMode}</h2>
              <div className={styles.modes}>
                {studyModes.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setMode(mode)
                      navigate('/estudar')
                    }}
                  >
                    <svg viewBox="0 0 48 48" aria-hidden="true">
                      {modeIcons[mode]}
                    </svg>
                    {t.modes[mode]}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h2>{t.progress.street}</h2>
              <p className={styles.help}>{t.progress.streetHelp}</p>
              <Link to="/treinar/rua" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                {t.progress.street}
              </Link>
            </section>

            {tipsOf(code).length > 0 && course && (
              <section>
                <h2>{t.culture.title}</h2>
                <p className={styles.help}>{t.culture.intro(course.place)}</p>
                <Link to="/cultura" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                  {t.culture.see}
                </Link>
              </section>
            )}

            <section>
              {own.map((deck) => (
                <p key={deck.id} className={styles.own}>
                  <Link to={`/estudar/${deck.id}`}>{deck.name}</Link>
                  <Link to={`/baralhos/${deck.id}`} aria-label={`${t.seeCards}: ${deck.name}`}>
                    {t.seeCards}
                  </Link>
                </p>
              ))}
              <p className={styles.help}>{t.createCardHelp}</p>
              <Link to="/fichas/nova" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                {t.createCard}
              </Link>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

const modeIcons = {
  read: (
    <path d="M24 13C19 8 12 8 5 9v28c7-1 14-1 19 4 5-5 12-5 19-4V9c-7-1-14-1-19 4zM24 13v28" />
  ),
  listen: (
    <>
      <path className={styles.line} d="M7 31v-7a17 17 0 0 1 34 0v7" />
      <path d="M7 28h7v13h-3a4 4 0 0 1-4-4zM41 28h-7v13h3a4 4 0 0 0 4-4z" />
    </>
  ),
  speak: (
    <>
      <path d="M24 5a7 7 0 0 1 7 7v11a7 7 0 0 1-14 0V12a7 7 0 0 1 7-7z" />
      <path className={styles.line} d="M10 23a14 14 0 0 0 28 0M24 37v6" />
    </>
  ),
}
