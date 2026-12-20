import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Icon } from '../components/Icon'
import { useLogout } from '../features/auth/useAuth'
import { useCourse } from '../features/courses/CourseProvider'
import { tipsOf } from '../features/culture/tips'
import styles from './ProgressPage.module.css'

/** What is used once in a while: own cards, culture, settings and the way out. */
export function MorePage() {
  const { code, course, t } = useCourse()
  const logout = useLogout()
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code) })
  const own = decks.data?.filter((deck) => deck.official === false) ?? []
  const quiet = `${buttonStyles.button} ${buttonStyles.quiet}`
  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <h1>{t.menu.more}</h1>
        <section className={styles.card}>
          <p>{t.createCardHelp}</p>
          <Link to="/fichas/nova" className={quiet}>
            <Icon name="create" /> {t.createCard}
          </Link>
          {own.map((deck) => (
            <Link key={deck.id} to={`/baralhos/${deck.id}`}>
              {deck.name}
            </Link>
          ))}
        </section>
        {tipsOf(code).length > 0 && course && (
          <section className={styles.card}>
            <h2>
              <Icon name="culture" size={2.25} /> {t.culture.title}
            </h2>
            <p>{t.culture.intro(course.place)}</p>
            <Link to="/cultura" className={quiet}>
              {t.culture.see}
            </Link>
          </section>
        )}
        <section className={styles.card}>
          <Link to="/configuracoes" className={quiet}>
            <Icon name="settings" /> {t.settings}
          </Link>
          <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
            <Icon name="logout" size={1.5} /> {t.logout}
          </Button>
        </section>
      </main>
    </>
  )
}
