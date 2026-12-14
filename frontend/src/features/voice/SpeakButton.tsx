import { useTexts } from '../courses/CourseProvider'
import styles from './voice.module.css'

/** Leave `phrase` out when it would give away the answer. */
export function SpeakButton({ phrase, onClick }: { phrase?: string; onClick: () => void }) {
  const t = useTexts()
  return (
    <button
      type="button"
      className={styles.speak}
      aria-label={phrase ? `${t.listen}: ${phrase}` : t.listen}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.stopPropagation() // the card flips on click
        onClick()
      }}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" strokeLinejoin="round" />
        <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" strokeLinecap="round" />
      </svg>
    </button>
  )
}
