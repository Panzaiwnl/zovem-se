import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { AccountHeader } from '../components/AccountHeader'
import buttonStyles from '../components/Button.module.css'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from './HomePage.module.css'

export function HomePage() {
  const { code, course, isSaving, t } = useCourse()
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code) })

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
            </div>
            <Link to="/estudar" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
              {t.studyAll}
            </Link>
          </div>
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
        </section>
      </main>
    </>
  )
}
