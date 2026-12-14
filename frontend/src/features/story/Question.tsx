import { useTexts } from '../courses/CourseProvider'
import styles from './Question.module.css'
import { inLanguage, isSolved } from './story'
import type { Choice } from './types'

interface Props {
  choice: Choice
  base: string
  target: string
  /** Options tried so far, in order. */
  picked: number[]
  onPick: (option: number) => void
}

/** A wrong option explains itself and the person tries again. */
export function Question({ choice, base, target, picked, onPick }: Props) {
  const t = useTexts().story
  const solved = isSolved(choice, picked)
  const last = choice.options[picked.at(-1) ?? -1]
  const language = choice.answerIn === 'target' ? target : base
  return (
    <div className={styles.question}>
      <h2 id={choice.id}>{inLanguage(choice.prompt, base)}</h2>
      <ul aria-labelledby={choice.id}>
        {choice.options.map((option, i) => {
          const result = !picked.includes(i) ? undefined : option.right ? 'right' : 'wrong'
          return (
            <li key={i}>
              <button type="button" data-result={result} disabled={solved || result !== undefined} onClick={() => onPick(i)}>
                <span lang={language}>{inLanguage(option.text, language)}</span>
                {result && <span aria-hidden="true">{result === 'right' ? '✓' : '✕'}</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <p role="status" className={styles.feedback}>
        {last && <strong>{solved ? t.right : t.almost}</strong>}{' '}
        {last && (solved ? choice.answerIn === 'target' && inLanguage(last.text, base) : inLanguage(last.why ?? {}, base))}
      </p>
    </div>
  )
}
