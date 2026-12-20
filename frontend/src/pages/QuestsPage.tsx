import { useQuery } from '@tanstack/react-query'
import { fetchQueue, fetchStats } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import { useCourse } from '../features/courses/CourseProvider'
import { Badges } from '../features/progress/Badges'
import { Quests } from '../features/progress/Quests'
import { errorText } from '../i18n'
import styles from './ProgressPage.module.css'

/** What to do today, and the medals for keeping at it. */
export function QuestsPage() {
  const { code, isSaving, t } = useCourse()
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const error = stats.error ?? today.error
  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <h1>{t.menu.quests}</h1>
        {error ? <p role="alert">{errorText(t, error)}</p> : !(stats.data && today.data) && <p role="status">{t.loading}</p>}
        {stats.data && today.data && (
          <section className={styles.card}>
            <h2>{t.progress.quests}</h2>
            <Quests stats={stats.data} waiting={today.data.cards.length} />
          </section>
        )}
        {stats.data && (
          <section className={styles.card}>
            <h2>{t.progress.badges}</h2>
            <Badges stats={stats.data} />
          </section>
        )}
      </main>
    </>
  )
}
