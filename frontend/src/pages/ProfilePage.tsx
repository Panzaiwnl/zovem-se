import { useQuery } from '@tanstack/react-query'
import { fetchStats } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import { Icon } from '../components/Icon'
import { useTexts } from '../features/courses/CourseProvider'
import { ProfileCard } from '../features/profile/ProfileCard'
import { answersToday, goals, levelOf, useDailyGoal, xpOf } from '../features/progress/progress'
import { errorText } from '../i18n'
import styles from './ProgressPage.module.css'

/** Who is learning, the level, the totals and today's goal. */
export function ProfilePage() {
  const t = useTexts()
  const p = t.progress
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const { goal, setGoal, saved, error } = useDailyGoal()

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <h1>{t.menu.profile}</h1>
        <ProfileCard className={`${styles.card} ${styles.wide}`} />
        {stats.isPending && <p role="status">{t.loading}</p>}
        {stats.error && <p role="alert">{errorText(t, stats.error)}</p>}
        {stats.data && (
          <>
            <section className={styles.card}>
              {(() => {
                const xp = xpOf(stats.data)
                const { level, into, needed } = levelOf(xp)
                return (
                  <>
                    <h2>
                      <Icon name="level" size={2.5} /> {p.level(level)} <span>· {xp} XP</span>
                    </h2>
                    <progress value={into} max={needed} aria-label={p.toNext(needed - into)} />
                    <p>{p.toNext(needed - into)}</p>
                    <p>{p.totals(stats.data.days_studied, stats.data.known_cards)}</p>
                  </>
                )
              })()}
            </section>

            <section className={styles.card}>
              <h2>
                <Icon name="goal" size={2.5} /> {p.goal}
              </h2>
              <progress value={Math.min(answersToday(stats.data), goal)} max={goal} aria-hidden="true" />
              <p>{answersToday(stats.data) >= goal ? p.goalMet : p.goalAnswers(answersToday(stats.data), goal)}</p>
              <fieldset className={styles.goals}>
                <legend>{p.chooseGoal}</legend>
                {goals.map((n) => (
                  <label key={n}>
                    <input type="radio" name="goal" checked={goal === n} onChange={() => setGoal(n)} />
                    {n}
                  </label>
                ))}
              </fieldset>
              <p role="status" className={styles.saved}>
                {saved && t.settingsSaved}
              </p>
              {error && <p role="alert">{errorText(t, error)}</p>}
            </section>
          </>
        )}
      </main>
    </>
  )
}
