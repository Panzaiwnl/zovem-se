import { type CharacterId, characters } from './characters'
import styles from './DialogueBubble.module.css'

interface Props {
  speaker: CharacterId
  text: string
  /** Language of the text. */
  lang: string
  /** Left out while it is hidden. */
  translation?: string
  /** Says what the translation is, when it is not plainly a translation. */
  translationLabel?: string
  /** Language of the translation, when it is not the one of the page. */
  translationLang?: string
}

/** What a character says, to place above the two: Julian on the left, Kat, Maggie or Facundo on the right. */
export function DialogueBubble({ speaker, text, lang, translation, translationLabel, translationLang }: Props) {
  return (
    <figure className={styles.bubble} data-speaker={speaker}>
      <figcaption className={styles.speaker}>{characters[speaker].name}</figcaption>
      <p className={styles.text} lang={lang}>
        {text}
      </p>
      {translation && (
        <p className={styles.translation}>
          {translationLabel && <strong>{translationLabel}: </strong>}
          <span lang={translationLang}>{translation}</span>
        </p>
      )}
    </figure>
  )
}
