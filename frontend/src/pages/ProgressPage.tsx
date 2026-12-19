import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchStats } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import buttonStyles from '../components/Button.module.css'
import { Icon } from '../components/Icon'
import { useMe } from '../features/auth/useAuth'
import { useTexts } from '../features/courses/CourseProvider'
import { badgesOf, goals, levelOf, useDailyGoal, xpOf } from '../features/progress/progress'
import { useStoryProgress } from '../features/story/progress'
import { errorText } from '../i18n'
import styles from './ProgressPage.module.css'

/** Level, today's goal, badges and the mistakes to practise again. */
export function ProgressPage() {
  const t = useTexts()
  const p = t.progress
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const [goal, setGoal] = useDailyGoal()
  const { progress } = useStoryProgress(useMe().data?.id ?? '')
  const episodes = Object.values(progress).filter((e) => e.finished).length

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to="/" className={styles.back}>
          {t.backToDecks}
        </Link>
        <h1>{p.title}</h1>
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
              <progress value={Math.min(stats.data.answers_today, goal)} max={goal} aria-hidden="true" />
              <p>{stats.data.answers_today >= goal ? p.goalMet : p.goalAnswers(stats.data.answers_today, goal)}</p>
              <fieldset className={styles.goals}>
                <legend>{p.chooseGoal}</legend>
                {goals.map((n) => (
                  <label key={n}>
                    <input type="radio" name="goal" checked={goal === n} onChange={() => setGoal(n)} />
                    {n}
                  </label>
                ))}
              </fieldset>
            </section>

            <section className={styles.card}>
              <h2>
                <Icon name="mistakes" size={2.5} /> {p.mistakes}
              </h2>
              <p>{p.mistakesHelp}</p>
              <Link to="/treinar/erros" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                {t.practice.start}
              </Link>
            </section>

            <section className={styles.card}>
              <h2>
                <Icon name="street" size={2.5} /> {p.street}
              </h2>
              <p>{p.streetHelp}</p>
              <Link to="/treinar/rua" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                {p.street}
              </Link>
            </section>

            <section className={styles.card}>
              <h2>{p.badges}</h2>
              <ul className={styles.badges}>
                {badgesOf(stats.data, episodes, goal).map((badge) => {
                  const [name, how] = p.badge[badge.id]
                  return (
                    <li key={badge.id} data-earned={badge.earned}>
                      <Icon name={badge.id} size={3.5} className={styles.medal} />
                      <span>
                        <strong>{name}</strong>
                        <span>{how}</span>
                        {!badge.earned && <progress value={badge.progress} max={1} aria-hidden="true" />}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}
      </main>
    </>
  )
}
