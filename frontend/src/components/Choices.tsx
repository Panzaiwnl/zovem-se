import { type ReactNode, useId } from 'react'
import styles from './Choices.module.css'

interface Props<T extends string | number> {
  legend: string
  hint?: string
  options: { value: T; label: string; lang?: string; icon?: ReactNode }[]
  value: T | undefined
  onChange: (value: T) => void
}

/** A few short options side by side, where one is always chosen. */
export function Choices<T extends string | number>({ legend, hint, options, value, onChange }: Props<T>) {
  const id = useId()
  return (
    <fieldset className={styles.choices} aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} lang={option.lang}>
          <input type="radio" name={id} checked={option.value === value} onChange={() => onChange(option.value)} />
          {option.icon}
          {option.label}
        </label>
      ))}
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
    </fieldset>
  )
}
