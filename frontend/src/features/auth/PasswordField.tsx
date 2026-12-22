import { useEffect, useId, useRef, useState } from 'react'
import styles from './auth.module.css'
import { useTexts } from '../courses/CourseProvider'
import { missingIn, passwordRules } from './password'

interface Props {
  id?: string
  label: string
  value: string
  onChange: (value: string) => void
  /** A password being chosen now, and not one that already exists. */
  isNew?: boolean
  /** Why it was refused. */
  error?: string
}

export function PasswordField({ id: given, label, value, onChange, isNew = false, error }: Props) {
  const ownId = useId()
  const id = given ?? ownId
  const t = useTexts()
  const input = useRef<HTMLInputElement>(null)
  const [shown, setShown] = useState(false)
  const missing = isNew ? missingIn(value) : []
  // The browser says this at the field, and does not send the form.
  const incomplete = missing.length ? `${t.passwordRules.title} ${missing.map((rule) => t.passwordRules[rule]).join(', ')}` : ''

  useEffect(() => input.current?.setCustomValidity(incomplete), [incomplete])

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.password}>
        <input
          ref={input}
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-error ${id}-hint`}
          minLength={isNew ? 8 : undefined}
          maxLength={200}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button type="button" aria-label={shown ? t.hidePassword : t.showPassword} onClick={() => setShown(!shown)}>
          {shown ? t.hide : t.show}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {isNew && (
        <div id={`${id}-hint`} className={styles.rules}>
          {t.passwordRules.title}
          <ul>
            {passwordRules.map((rule) => {
              const done = !missing.includes(rule)
              return (
                <li key={rule} data-done={done || undefined}>
                  <span aria-hidden="true">{done ? '✓' : '○'}</span>
                  <span>{t.passwordRules[rule]}</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
