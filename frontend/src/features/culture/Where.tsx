import { lazy, Suspense, useEffect, useState } from 'react'
import { ErrorBoundary } from '../../components/ErrorBoundary'
import { useCourse } from '../courses/CourseProvider'
import { curiositiesOf, placeOf, timeIn } from './places'
import styles from './Where.module.css'

// The outlines are the heavy part, so they come after the page. Their file may not
// come at all: the old ones go away when a new version is published.
const CountryMap = lazy(() => import('./CountryMap'))

/** Where the language is spoken: the map, the capital and the time there now. */
export function Where() {
  const { code, t } = useCourse()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const clock = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(clock)
  }, [])
  const place = placeOf(code)
  if (!place) return null
  return (
    <div className={styles.where}>
      <ErrorBoundary fallback={<div className={styles.map} />}>
        <Suspense fallback={<div className={styles.map} />}>
          <CountryMap map={place.map} city={place.city} label={t.culture.map(place.country, place.city)} />
        </Suspense>
      </ErrorBoundary>
      <strong>{place.country}</strong>
      <span>{t.culture.capital(place.capital)}</span>
      <span>{t.culture.timeThere(timeIn(place.timeZone, now, code.split('-')[0]))}</span>
    </div>
  )
}

/** One curiosity at a time, and a button for the next. */
export function Curiosity() {
  const { code, t } = useCourse()
  const [turn, setTurn] = useState(0)
  const all = curiositiesOf(code, new Date())
  if (all.length === 0) return null
  const { title, text } = all[turn % all.length]
  return (
    <div className={styles.curiosity}>
      <div aria-live="polite">
        {title && <strong>{title}</strong>}
        <p>{text}</p>
      </div>
      <button type="button" onClick={() => setTurn(turn + 1)}>
        {t.culture.another}
      </button>
    </div>
  )
}
