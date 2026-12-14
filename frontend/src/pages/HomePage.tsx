import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { fetchQueue, fetchStats } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import buttonStyles from '../components/Button.module.css'
import { Solo } from '../features/characters/Character'
import { castOf } from '../features/characters/interactions'
import { useLead } from '../features/characters/useLead'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import { StoryCard } from '../features/story/StoryCard'
import { Streak } from '../features/study/Streak'
import { errorText } from '../i18n'
import styles from './HomePage.module.css'

export function HomePage() {
  const { code, course, isSaving, t } = useCourse()
  // Whoever speaks the language learned waits in the city.
  const lead = useLead(course?.target_language)
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code) })
  // The server only knows the new course after saving it.
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })

  const fresh = today.data?.cards.filter((c) => c.new).length ?? 0
  const due = (today.data?.cards.length ?? 0) - fresh
  const tasks = [due > 0 && t.toReview(due), fresh > 0 && t.newCards(fresh)].filter(Boolean).join(', ')
  const done = today.data !== undefined && !tasks

  const seen = decks.data?.reduce((sum, deck) => sum + deck.seen_count, 0) ?? 0
  const total = decks.data?.reduce((sum, deck) => sum + deck.card_count, 0) ?? 0

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <CoursePicker />
        <section aria-busy={isSaving || decks.isPending}>
          <div className={styles.title}>
            <div>
              <h1>{course?.name}</h1>
              <p className={styles.place}>{course?.place}</p>
              <p className={styles.today}>{today.data && (done ? t.todayDone : `${t.today}: ${tasks}`)}</p>
              <Streak stats={stats.data} />
              <Link to="/estudar" className={`${buttonStyles.button} ${done ? buttonStyles.quiet : buttonStyles.primary}`}>
                {t.studyAll}
              </Link>
            </div>
            {course && <Solo cast={castOf(course)} who={lead === 'julian' ? 'left' : 'right'} className={styles.character} />}
          </div>
          <StoryCard />
          {total > 0 && (
            <div className={styles.progress}>
              <progress value={seen} max={total} aria-hidden="true" />
              <p>{t.seenCards(seen, total)}</p>
            </div>
          )}
          {decks.isPending && <p role="status">{t.loading}</p>}
          {decks.error && <p role="alert">{errorText(t, decks.error)}</p>}
          <ul className={styles.decks}>
            {decks.data?.map((deck) => (
              <li key={deck.id}>
                <Link to={`/estudar/${deck.id}`} className={styles.deck}>
                  <span>{deck.name}</span>
                  <span className={styles.count}>
                    {deck.due_count > 0 && <strong>{t.toReview(deck.due_count)}, </strong>}
                    {t.newCards(deck.card_count - deck.seen_count)}
                  </span>
                </Link>
                <Link to={`/baralhos/${deck.id}`} className={styles.browse} aria-label={`${t.seeCards}: ${deck.name}`}>
                  {t.seeCards}
                </Link>
              </li>
            ))}
          </ul>
          <p className={styles.create}>
            <Link to="/fichas/nova" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
              {t.createCard}
            </Link>
            <span>{t.createCardHelp}</span>
          </p>
        </section>
      </main>
    </>
  )
}
