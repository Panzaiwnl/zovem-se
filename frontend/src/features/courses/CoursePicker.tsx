import { useId, useRef, useState } from 'react'
import { Choices } from '../../components/Choices'
import { Flag } from '../../components/Flag'
import { errorText, textsFor } from '../../i18n'
import { cityOf } from './city'
import styles from './CoursePicker.module.css'
import { useCourse } from './CourseProvider'

interface Props {
  /**
   * Changes the course only once a course is chosen: choosing "I speak" just
   * lists what that language can learn. Without it, every choice applies.
   */
  waitForCourse?: boolean
  /**
   * Where "I speak" goes: over the courses, tucked under them until asked
   * for, or nowhere.
   */
  base?: 'shown' | 'tucked' | 'none'
}

/** "I speak" and "I want to learn". */
export function CoursePicker({ waitForCourse = false, base: place = 'shown' }: Props) {
  const compactBase = place === 'tucked'
  const id = useId()
  const pickerRef = useRef<HTMLDivElement>(null)
  const { code, course, courses, choose, error, t: current } = useCourse()
  const [wanted, setWanted] = useState<string>()
  const [pickingBase, setPickingBase] = useState(!compactBase)

  // One entry per base language, pointing to its first course.
  const bases = courses.filter((c, i) => courses.findIndex((o) => o.base_language === c.base_language) === i)
  const base = (waitForCourse && wanted) || course?.base_language
  const currentBase = bases.find((b) => b.base_language === base)
  const options = courses.filter((c) => c.base_language === base)
  // Whoever picks another language they speak reads the rest in it.
  const t = base && base !== course?.base_language ? textsFor(base) : current

  const baseChoices = bases.length > 1 && (
    <Choices
      legend={t.iSpeak}
      value={base}
      options={bases.map((b) => ({
        value: b.base_language,
        label: b.base_language_name,
        lang: b.base_language,
        icon: <Flag language={b.base_language} />,
      }))}
      onChange={(language) => {
        if (waitForCourse) {
          setWanted(language)
          if (compactBase) {
            setPickingBase(false)
            pickerRef.current?.parentElement?.scrollTo?.({ top: 0 })
          }
          return
        }
        const first = bases.find((b) => b.base_language === language)
        if (first) choose(first.code)
      }}
    />
  )

  const showCourses = !compactBase || !pickingBase

  return (
    <div ref={pickerRef} className={styles.picker}>
      {place === 'shown' && baseChoices}

      {compactBase && pickingBase && (
        <div className={styles.subView}>
          <button
            type="button"
            className={styles.back}
            onClick={() => setPickingBase(false)}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
            {t.iWantToLearn}
          </button>
          {baseChoices}
        </div>
      )}

      {showCourses && (
        <fieldset className={styles.courses}>
          <legend>{t.iWantToLearn}</legend>
          {base !== course?.base_language && <p className={styles.next}>{t.chooseCourse}</p>}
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
              <span className={styles.check} aria-hidden="true" />
            </label>
          ))}
        </fieldset>
      )}

      {compactBase && !pickingBase && bases.length > 1 && (
        <div className={styles.baseSection}>
          <button
            type="button"
            className={styles.baseToggle}
            onClick={() => {
              setPickingBase(true)
              pickerRef.current?.parentElement?.scrollTo?.({ top: 0 })
            }}
          >
            <span className={styles.baseLabel}>{t.iSpeak}</span>
            {currentBase && (
              <span className={styles.baseCurrent} lang={currentBase.base_language}>
                <Flag language={currentBase.base_language} />
                {currentBase.base_language_name}
              </span>
            )}
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      <div role="alert" className={styles.error}>
        {errorText(t, error)}
      </div>
    </div>
  )
}
