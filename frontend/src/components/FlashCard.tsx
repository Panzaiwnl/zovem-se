import type { Card } from '../api/decks'
import type { ConcreteMode } from '../features/study/mode'
import { useTexts } from '../features/courses/CourseProvider'
import { kanaOf, soundOf, type Sound } from '../features/study/sound'
import { SoundExample, SoundsLike } from '../features/study/SoundExample'
import { SpeakButton } from '../features/voice/SpeakButton'
import { CardTags } from './CardTags'
import styles from './FlashCard.module.css'

interface Props {
  card: Card
  /** Language of the front. */
  lang: string
}

interface QuestionProps extends Props {
  /** What the person sees, or only hears, before the answer. */
  mode: ConcreteMode
  revealed: boolean
  onSpeak: () => void
}

/** What a card under study asks and, once it is answered, its front. */
export function StudyQuestion({ card, lang, mode, revealed, onSpeak }: QuestionProps) {
  const t = useTexts()
  const sound = soundOf(card)
  // A letter is always read: its sound is an example word, which comes with the answer.
  const asks = revealed || sound ? 'read' : mode
  return (
    <>
      {asks === 'listen' && <p className={styles.prompt}>{t.listenPrompt}</p>}
      {asks === 'speak' && <p className={styles.prompt}>{t.speakPrompt}</p>}
      {asks === 'speak' && (
        <p className={styles.front} data-long={card.translation.length > 22 || undefined}>
          {card.translation}
        </p>
      )}
      {asks === 'read' && <CardFront card={card} lang={lang} />}
      {asks === 'read' && sound && !revealed && <p className={styles.prompt}>{t.soundPrompt}</p>}
      {asks !== 'speak' && !sound && <SpeakButton phrase={asks === 'read' ? card.front : undefined} onClick={onSpeak} />}
    </>
  )
}

interface AnswerProps extends Props {
  /** Written by the person who studies it. */
  isOwn: boolean
  onSpeak: () => void
}

export function StudyAnswer({ card, lang, isOwn, onSpeak }: AnswerProps) {
  const t = useTexts()
  const sound = soundOf(card)
  return (
    <div className={styles.answer}>
      {sound ? <SoundBack card={card} sound={sound} lang={lang} onSpeak={onSpeak} /> : <PhraseBack card={card} />}
      {!isOwn && !card.native_reviewed && <p className={styles.unreviewed}>{t.notReviewedShort}</p>}
    </div>
  )
}

function CardFront({ card, lang }: Props) {
  const t = useTexts()
  const kana = kanaOf(card.front)
  // A kana and its Latin letters side by side read like one word: each gets its label.
  if (kana)
    return (
      <dl className={styles.kana}>
        <div>
          <dt>{t.kana}</dt>
          <dd className={styles.front} lang={lang}>
            {kana.kana}
          </dd>
        </div>
        <div>
          <dt>{t.latin}</dt>
          <dd className={styles.latin}>{kana.latin}</dd>
        </div>
      </dl>
    )
  return (
    <p className={styles.front} lang={lang} data-long={card.front.length > 22 || undefined}>
      {card.front}
    </p>
  )
}

function PhraseBack({ card }: { card: Card }) {
  const t = useTexts()
  return (
    <>
      {card.pronunciation && <p className={styles.pronunciation}>{card.pronunciation}</p>}
      <dl>
        <div>
          <dt>{t.translation}</dt>
          <dd>{card.translation}</dd>
        </div>
        {card.street_equivalent && (
          <div>
            <dt>{t.onTheStreet}</dt>
            <dd>{card.street_equivalent}</dd>
          </div>
        )}
      </dl>
      {card.cultural_note && <p className={styles.note}>{card.cultural_note}</p>}
      <CardTags card={card} />
    </>
  )
}

/** A letter: what it sounds like, then a word that has it. */
function SoundBack({ card, sound, lang, onSpeak }: Props & { sound: Sound; onSpeak: () => void }) {
  return (
    <>
      {card.pronunciation && <SoundsLike sound={card.pronunciation} />}
      <p className={styles.explanation}>{sound.explanation}</p>
      <SoundExample sound={sound} lang={lang} onSpeak={onSpeak} />
      {card.cultural_note && <p className={styles.note}>{card.cultural_note}</p>}
      <CardTags card={card} />
    </>
  )
}
