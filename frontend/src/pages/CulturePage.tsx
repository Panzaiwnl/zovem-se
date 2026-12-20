import { Link } from 'react-router-dom'
import { AccountHeader } from '../components/AccountHeader'
import { Icon } from '../components/Icon'
import { useCourse } from '../features/courses/CourseProvider'
import { placeOf } from '../features/culture/places'
import { tipsOf } from '../features/culture/tips'
import { Where } from '../features/culture/Where'
import styles from './CulturePage.module.css'

/** How people behave where the language is spoken, in the language of whoever studies. */
export function CulturePage() {
  const { code, course, t } = useCourse()
  const tips = tipsOf(code)
  const place = placeOf(code)
  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to="/" className={styles.back}>
          {t.backToDecks}
        </Link>
        <h1>
          <Icon name="culture" size={3} /> {t.culture.title}
        </h1>
        {course && <p className={styles.intro}>{t.culture.intro(course.place)}</p>}
        {place && (
          <section className={styles.place}>
            <Where />
            <div>
              <h2>{t.culture.didYouKnow}</h2>
              <ul>
                {place.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
        <ul className={styles.tips}>
          {tips.map((tip) => (
            <li key={tip.title}>
              <h2>{tip.title}</h2>
              <p>{tip.text}</p>
            </li>
          ))}
        </ul>
        <p className={styles.reviewed}>{t.culture.notReviewed}</p>
      </main>
    </>
  )
}
