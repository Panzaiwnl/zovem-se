import type { ReactNode } from 'react'
import { type CharacterId, characters } from './characters'
import type { Hints } from '../story/hints'
import { HintText } from '../story/HintText'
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
  /** What the words of the language learned mean, and which of the two texts is in it. */
  hints?: Hints
  hinted?: 'text' | 'translation'
  onHint?: () => void
  /** Shows or hides the translation, right after it. */
  toggle?: ReactNode
}

/** What a character says, to place above the two: Julian on the left, Kat, Maggie or Facundo on the right. */
export function DialogueBubble({ speaker, text, lang, translation, translationLabel, translationLang, hints, hinted = 'text', onHint, toggle }: Props) {
  const withHints = (said: string) => (hints ? <HintText key={said} text={said} hints={hints} onOpen={onHint} /> : said)
  return (
    <figure className={styles.bubble} data-speaker={speaker}>
      <figcaption className={styles.speaker}>{characters[speaker].name}</figcaption>
      <p className={styles.text} lang={lang} data-long={text.length > 110 ? 'very' : text.length > 60 || undefined}>
        {hinted === 'text' ? withHints(text) : text}
      </p>
      {(translation || toggle) && (
        <p className={styles.translation}>
          {translationLabel && <strong>{translationLabel}: </strong>}
          {translation && <span lang={translationLang}>{hinted === 'translation' ? withHints(translation) : translation}</span>} {toggle}
        </p>
      )}
    </figure>
  )
}
