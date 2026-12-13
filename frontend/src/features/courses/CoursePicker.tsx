import { useId } from 'react'
import { errorText } from '../../i18n'
import styles from './CoursePicker.module.css'
import { useCourse } from './CourseProvider'

/** "I speak" and "I want to learn". Choosing applies right away. */
export function CoursePicker() {
  const id = useId()
  const { code, course, courses, choose, error, t } = useCourse()

  // One entry per base language, pointing to its first course.
  const bases = courses.filter((c, i) => courses.findIndex((o) => o.base_language === c.base_language) === i)
  const options = courses.filter((c) => c.base_language === course?.base_language)

  return (
    <div className={styles.picker}>
      <fieldset className={styles.bases}>
        <legend>{t.iSpeak}</legend>
        {bases.map((base) => (
          <label key={base.base_language} lang={base.base_language}>
            <input
              type="radio"
              name={`${id}-base`}
              checked={base.base_language === course?.base_language}
              onChange={() => choose(base.code)}
            />
            {base.base_language_name}
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.courses}>
        <legend>{t.iWantToLearn}</legend>
        {options.map((option) => (
          <label key={option.code}>
            <input
              type="radio"
              name={`${id}-course`}
              checked={option.code === code}
              onChange={() => choose(option.code)}
            />
            <span className={styles.name}>{option.name}</span>
            <span className={styles.detail}>
              {option.place}, {t.cardCount(option.card_count)}
            </span>
          </label>
        ))}
      </fieldset>

      <div role="alert" className={styles.error}>
        {errorText(t, error)}
      </div>
    </div>
  )
}
