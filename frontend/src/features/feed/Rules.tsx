import { useTexts } from '../courses/CourseProvider'
import styles from './Rules.module.css'

/** The short rules, closed until asked for. */
export function Rules() {
  const t = useTexts()
  return (
    <details className={styles.rules}>
      <summary>{t.feed.rulesTitle}</summary>
      <ul>
        {t.feed.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </details>
  )
}
