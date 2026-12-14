import { useId } from 'react'
import { Choices } from '../../components/Choices'
import { Flag } from '../../components/Flag'
import { errorText } from '../../i18n'
import { cityOf } from './city'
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
      {bases.length > 1 && (
        <Choices
          legend={t.iSpeak}
          value={course?.base_language}
          options={bases.map((b) => ({
            value: b.base_language,
            label: b.base_language_name,
            lang: b.base_language,
            icon: <Flag language={b.base_language} />,
          }))}
          onChange={(language) => {
            const base = bases.find((b) => b.base_language === language)
            if (base) choose(base.code)
          }}
        />
      )}

      <fieldset className={styles.courses}>
        <legend>{t.iWantToLearn}</legend>
        {options.map((option) => (
          <label key={option.code} data-city={cityOf(option.target_language)}>
            <input
              type="radio"
              name={`${id}-course`}
              checked={option.code === code}
              onChange={() => choose(option.code)}
            />
            <span className={styles.flag}>
              <Flag language={option.target_language} />
            </span>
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
