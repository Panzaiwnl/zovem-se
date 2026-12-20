import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { fetchDecks } from '../api/decks'
import { fetchQueue } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import buttonStyles from '../components/Button.module.css'
import { hasIcon, Icon } from '../components/Icon'
import { useCourse } from '../features/courses/CourseProvider'
import { currentStop, lessonOver } from '../features/path/stop'
import { studyModes, useStudyMode } from '../features/study/mode'
import { errorText } from '../i18n'
import cardStyles from './ProgressPage.module.css'
import styles from './TrainPage.module.css'

/** Everything there is to practise: the exercises of the lessons first, then the review of the cards. */
export function TrainPage() {
  const { code, isSaving, t } = useCourse()
  const navigate = useNavigate()
  const [, setMode] = useStudyMode()
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code) })
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const official = decks.data?.filter((deck) => deck.official !== false) ?? []
  const now = official[currentStop(official)]
  const over = official.filter(lessonOver)
  const waiting = today.data?.cards.length ?? 0
  const quiet = `${buttonStyles.button} ${buttonStyles.quiet}`

  return (
    <>
      <AccountHeader />
      <main className={cardStyles.main}>
        <h1>{t.menu.practice}</h1>
        {decks.isPending && <p role="status">{t.loading}</p>}
        {decks.error && <p role="alert">{errorText(t, decks.error)}</p>}

        {now && (
          <section className={cardStyles.card}>
            <h2>
              <Icon name={hasIcon(now.situation) ? now.situation : 'practice'} size={2.5} /> {t.practice.lesson(now.name)}
            </h2>
            <Link to={`/treinar/${now.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
              {t.practice.lessonStart}
            </Link>
          </section>
        )}

        {over.length > 0 && (
          <section className={cardStyles.card}>
            <h2>{t.menu.lessonsDone}</h2>
            <ul className={styles.lessons}>
              {over.map((deck) => (
                <li key={deck.id}>
                  <Link to={`/treinar/${deck.id}`}>
                    <Icon name={hasIcon(deck.situation) ? deck.situation : 'practice'} size={2} /> {deck.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={cardStyles.card}>
          <h2>{t.studyAll}</h2>
          {today.error && <p role="alert">{errorText(t, today.error)}</p>}
          {today.data && waiting === 0 && <p>{t.todayDone}</p>}
          {waiting > 0 && (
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
                  <Icon name={mode} size={3} />
                  {t.modes[mode]}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className={cardStyles.card}>
          <h2>
            <Icon name="street" size={2.5} /> {t.progress.street}
          </h2>
          <p>{t.progress.streetHelp}</p>
          <Link to="/treinar/rua" className={quiet}>
            {t.progress.street}
          </Link>
        </section>

        <section className={cardStyles.card}>
          <h2>
            <Icon name="mistakes" size={2.5} /> {t.progress.mistakes}
          </h2>
          <p>{t.progress.mistakesHelp}</p>
          <Link to="/treinar/erros" className={quiet}>
            {t.progress.mistakes}
          </Link>
        </section>
      </main>
    </>
  )
}
