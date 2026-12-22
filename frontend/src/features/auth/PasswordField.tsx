import { useId, useState } from 'react'
import styles from './auth.module.css'
import { useTexts } from '../courses/CourseProvider'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  /** A password being chosen now, and not one that already exists. */
  isNew?: boolean
}

export function PasswordField({ label, value, onChange, isNew = false }: Props) {
  const id = useId()
  const t = useTexts()
  const [shown, setShown] = useState(false)
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.password}>
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          aria-describedby={isNew ? `${id}-hint` : undefined}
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
      {isNew && (
        <p id={`${id}-hint`} className={styles.hint}>
          {t.passwordHint}
        </p>
      )}
    </div>
  )
}
