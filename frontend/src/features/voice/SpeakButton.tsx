import { Icon } from '../../components/Icon'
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
      <Icon name="sound" />
    </button>
  )
}
