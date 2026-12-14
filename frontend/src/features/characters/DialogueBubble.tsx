import { type CharacterId, characters } from './characters'
import styles from './DialogueBubble.module.css'

interface Props {
  speaker: CharacterId
  /** When it is not the usual one. */
  name?: string
  text: string
  /** Language of the text. */
  lang: string
  /** Left out while it is hidden. */
  translation?: string
}

/** What a character says, to place above the two: Julian on the left, Kat on the right. */
export function DialogueBubble({ speaker, name = characters[speaker].name, text, lang, translation }: Props) {
  return (
    <figure className={styles.bubble} data-speaker={speaker}>
      <figcaption className={styles.speaker}>{name}</figcaption>
      <p className={styles.text} lang={lang}>
        {text}
      </p>
      {translation && <p className={styles.translation}>{translation}</p>}
    </figure>
  )
}
