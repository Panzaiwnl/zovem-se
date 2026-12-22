import { useId, useMemo, useRef } from 'react'
import choiceStyles from '../../components/Choices.module.css'
import { useCourse } from '../courses/CourseProvider'
import { EmojiPicker } from '../emoji/EmojiPicker'
import { useCaret } from '../emoji/useCaret'
import styles from './AboutFields.module.css'
import { type About, countries, interests, languageLevels, type LanguageLevel, maxBio, maxInterests, maxLanguages, nameOf, named, spokenLanguages } from './about'

export const bioLetters = (bio: string) => [...bio.trim()].length

/** Where the person is from, what they speak and like, and a few words. All optional. */
export function AboutFields({ value, onChange }: { value: About; onChange: (changes: Partial<About>) => void }) {
  const id = useId()
  const { code, t } = useCourse()
  const reader = code.split('-')[0]
  const a = t.about
  const caret = useCaret()
  const adder = useRef<HTMLSelectElement>(null)
  const countryNames = useMemo(() => named('region', countries, reader), [reader])
  const languageNames = useMemo(() => named('language', spokenLanguages, reader), [reader])
  const letters = bioLetters(value.bio)
  const full = value.interests.length >= maxInterests

  return (
    <>
      <p className={styles.hint}>{a.whoSees}</p>

      <div className={styles.field}>
        <label htmlFor={`${id}-country`}>{a.country}</label>
        <select id={`${id}-country`} value={value.country} onChange={(event) => onChange({ country: event.target.value })}>
          <option value="">{t.profile.noReason}</option>
          {countryNames.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-bio`}>{a.bio}</label>
        <textarea
          ref={caret.field}
          id={`${id}-bio`}
          rows={3}
          value={value.bio}
          onBlur={caret.onBlur}
          onFocus={caret.onFocus}
          onChange={(event) => onChange({ bio: event.target.value })}
        />
        <div className={styles.tools}>
          <EmojiPicker onPick={(emoji) => onChange({ bio: caret.put(value.bio, emoji) })} />
          <p className={styles.count} data-over={letters > maxBio || undefined}>
            {letters}/{maxBio}
          </p>
        </div>
      </div>

      <fieldset className={styles.languages}>
        <legend>{a.languages}</legend>
        {value.languages.map((spoken) => {
          const name = nameOf('language', spoken.code, reader)
          return (
            <div key={spoken.code} className={styles.language}>
              <span>{name}</span>
              <select
                aria-label={a.levelOf(name)}
                value={spoken.level}
                onChange={(event) =>
                  onChange({
                    languages: value.languages.map((other) =>
                      other.code === spoken.code ? { ...other, level: event.target.value as LanguageLevel } : other,
                    ),
                  })
                }
              >
                {languageLevels.map((level) => (
                  <option key={level} value={level}>
                    {a.levels[level]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={a.removeLanguage(name)}
                onClick={() => {
                  onChange({ languages: value.languages.filter((other) => other.code !== spoken.code) })
                  // This button is about to leave. With the list full, the field to add only comes back after it.
                  setTimeout(() => adder.current?.focus())
                }}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          )
        })}
        {value.languages.length < maxLanguages && (
          <select
            ref={adder}
            aria-label={a.addLanguage}
            value=""
            onChange={(event) => {
              const added = event.target.value
              // The language of the interface is most often the first one.
              onChange({ languages: [...value.languages, { code: added, level: added === reader ? 'native' : 'beginner' }] })
            }}
          >
            <option value="">{a.addLanguage}</option>
            {languageNames
              .filter((language) => !value.languages.some((spoken) => spoken.code === language.code))
              .map((language) => (
                <option key={language.code} value={language.code}>
                  {language.name}
                </option>
              ))}
          </select>
        )}
      </fieldset>

      <fieldset className={`${choiceStyles.choices} ${styles.interests}`} aria-describedby={`${id}-most`}>
        <legend>{a.interests}</legend>
        <p id={`${id}-most`} className={choiceStyles.hint}>
          {a.upTo(maxInterests)}
        </p>
        {interests.map((interest) => {
          const chosen = value.interests.includes(interest)
          return (
            <label key={interest}>
              <input
                type="checkbox"
                checked={chosen}
                disabled={full && !chosen}
                onChange={() => onChange({ interests: chosen ? value.interests.filter((other) => other !== interest) : [...value.interests, interest] })}
              />
              {a.interest[interest]}
            </label>
          )
        })}
      </fieldset>
    </>
  )
}
