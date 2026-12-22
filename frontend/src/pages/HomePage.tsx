import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { fetchQueue, fetchStats } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import buttonStyles from '../components/Button.module.css'
import { CityPattern } from '../components/CityPattern'
import { headers } from '../features/characters/art'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { useLead } from '../features/characters/useLead'
import { useCourse } from '../features/courses/CourseProvider'
import { ConfirmEmail } from '../features/auth/ConfirmEmail'
import { isOfferedToConfirm, stopOffering } from '../features/auth/confirmOffer'
import { useMe } from '../features/auth/useAuth'
import { nextStep } from '../features/path/next'
import { Path } from '../features/path/Path'
import { UsernameField } from '../features/profile/UsernameField'
import { LevelSummary } from '../features/progress/Level'
import { Quests } from '../features/progress/Quests'
import { useDailyGoal } from '../features/progress/progress'
import { useStoryProgress } from '../features/story/progress'
import { inLanguage, seasonOf } from '../features/story/story'
import { Streak } from '../features/study/Streak'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './HomePage.module.css'

export function HomePage() {
  const { code, course, isSaving, t } = useCourse()
  // Whoever speaks the language learned waits in the city.
  const lead = useLead(course?.target_language)
  const art = course && headers[lead]
  const voice = useVoiceSettings()
  const speaker = useSpeaker(course?.target_language ?? '')
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code) })
  // The server only knows the new course after saving it.
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })

  const { goal } = useDailyGoal()
  const fresh = today.data?.cards.filter((c) => c.new).length ?? 0
  const due = (today.data?.cards.length ?? 0) - fresh
  // Reviews come first. New cards come from finished lessons; only as many as the daily goal are counted.
  const tasks = due > 0 ? t.toReview(due) : fresh > 0 ? t.newCards(Math.min(fresh, goal)) : ''
  const done = today.data !== undefined && !tasks
  // One button for the one thing to do now, the lesson, and the review beside it.
  const { data: me } = useMe()
  const [offered, setOffered] = useState(() => !!me && isOfferedToConfirm(me.id))
  const story = useStoryProgress(me?.id ?? '')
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
  const sample = course?.sample

  return (
    <div className={styles.page}>
      <AccountHeader />
      <main>
        <section className={styles.hero} data-art={art && lead} style={{ background: art?.background }}>
          {art ? <img src={art.image} alt="" className={styles.art} /> : <span className={styles.photo} aria-hidden="true" />}
          <div className={styles.inside}>
            <div className={styles.today}>
              {me?.settings.display_name && <p className={styles.hello}>{t.profile.hello(me.settings.display_name)}</p>}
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
                    {go && due > 0 ? t.home.reviewNow(due) : t.studyAll}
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
              </div>
            )}
          </div>
          <div className={styles.strip} aria-hidden="true">
            <CityPattern className={styles.pattern} />
          </div>
        </section>

        <div className={styles.body}>
          <section aria-busy={isSaving || decks.isPending} className={styles.trail}>
            {me && !me.settings.username && (
              <div className={styles.pickHandle}>
                <h2>{t.friends.pickUsernameTitle}</h2>
                <UsernameField />
              </div>
            )}
            {me && offered && (
              <div className={styles.confirm}>
                <ConfirmEmail
                  onDone={() => stopOffering(me.id)}
                  onLater={() => {
                    stopOffering(me.id)
                    setOffered(false)
                  }}
                />
              </div>
            )}
            <h2>{t.home.path}</h2>
            {decks.isPending && <p role="status">{t.loading}</p>}
            {decks.error && <p role="alert">{errorText(t, decks.error)}</p>}
            {official.length > 0 && <Path decks={official} lead={lead} />}
          </section>

          <aside className={styles.side}>
            {(total > 0 || Boolean(stats.data?.streak)) && (
              <section>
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

            {stats.data && today.data && (
              <section>
                <h2>{t.progress.quests}</h2>
                <Quests stats={stats.data} waiting={today.data.cards.length} />
              </section>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}
