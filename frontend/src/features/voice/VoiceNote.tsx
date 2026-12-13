import { useTexts } from '../courses/CourseProvider'
import type { Outcome } from './speak'
import styles from './voice.module.css'

/** Says where the voice comes from, or that there is none. */
export function VoiceNote({ outcome }: { outcome: Outcome | undefined }) {
  const t = useTexts()
  if (outcome?.by === 'browser') return <p className={styles.note}>{t.browserVoice(outcome.voice)}</p>
  if (outcome?.by === 'server') return <p className={styles.note}>{t.syntheticVoice}</p>
  if (outcome?.by === 'nobody') return <p className={styles.note}>{t.noVoice}</p>
  return null
}
