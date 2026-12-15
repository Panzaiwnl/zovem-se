import { useTexts } from '../courses/CourseProvider'
import { SpeakButton } from '../voice/SpeakButton'
import type { Sound } from './sound'
import styles from './SoundExample.module.css'

interface Props {
  sound: Sound
  /** Language of the word. */
  lang: string
  /** Plays the word: the voice of these cards reads the example, not the letter. */
  onSpeak: () => void
}

/** The example word of a letter, in a box of its own, with the letter marked in it. */
export function SoundExample({ sound, lang, onSpeak }: Props) {
  const t = useTexts()
  const { word, meaning, parts } = sound.example
  return (
    <div className={styles.example}>
      <SpeakButton phrase={word} onClick={onSpeak} />
      <p>
        <span className={styles.label}>{t.example}</span>
        <span className={styles.word} lang={lang}>
          {parts ? (
            <>
              {parts[0]}
              <mark>{parts[1]}</mark>
              {parts[2]}
            </>
          ) : (
            word
          )}
        </span>
        {meaning && <span className={styles.meaning}>{meaning}</span>}
      </p>
    </div>
  )
}

/** "Sounds like h": the pronunciation of a letter, said as what it is. */
export function SoundsLike({ sound }: { sound: string }) {
  const t = useTexts()
  return (
    <p className={styles.soundsLike}>
      <span className={styles.label}>{t.soundsLike}</span> <strong>{sound}</strong>
    </p>
  )
}
