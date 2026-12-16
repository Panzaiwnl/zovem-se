import type { Card } from '../api/decks'
import type { StudyMode } from '../features/study/mode'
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

/** One card with its answer. */
export function FlashCard({ card, lang, onSpeak }: Props & { onSpeak: () => void }) {
  return (
    <article className={styles.card}>
      <CardFront card={card} lang={lang} />
      <CardBack card={card} lang={lang} onSpeak={onSpeak} />
    </article>
  )
}

interface StudyProps extends Props {
  /** What the person sees, or only hears, before the answer. */
  mode: StudyMode
  revealed: boolean
  /** Written by the person who studies it. */
  isOwn: boolean
  onSpeak: () => void
}

/** A card under study: same size on both sides, with the answer on demand. */
export function StudyCard({ card, lang, mode, revealed, isOwn, onSpeak }: StudyProps) {
  const t = useTexts()
  const sound = soundOf(card)
  // A letter is always read: its sound is an example word, which comes with the answer.
  const asks = revealed || sound ? 'read' : mode
  return (
    // The key restarts the animation on every flip and every card.
    <article key={`${card.id} ${revealed}`} className={`${styles.card} ${styles.study}`}>
      <div className={styles.spoken}>
        {asks === 'read' && (
          <div>
            <CardFront card={card} lang={lang} />
            {sound && !revealed && <p className={styles.prompt}>{t.soundPrompt}</p>}
          </div>
        )}
        {asks === 'listen' && <p className={styles.prompt}>{t.listenPrompt}</p>}
        {asks === 'speak' && (
          <div>
            <p className={styles.prompt}>{t.speakPrompt}</p>
            <p className={styles.front}>{card.translation}</p>
          </div>
        )}
        {asks !== 'speak' && !sound && <SpeakButton phrase={asks === 'read' ? card.front : undefined} onClick={onSpeak} />}
      </div>
      {revealed && (
        <>
          <CardBack card={card} lang={lang} onSpeak={onSpeak} />
          {!isOwn && !card.native_reviewed && <p className={styles.unreviewed}>{t.notReviewedShort}</p>}
        </>
      )}
    </article>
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
    <p className={styles.front} lang={lang}>
      {card.front}
    </p>
  )
}

function CardBack({ card, lang, onSpeak }: Props & { onSpeak: () => void }) {
  const sound = soundOf(card)
  return sound ? <SoundBack card={card} sound={sound} lang={lang} onSpeak={onSpeak} /> : <PhraseBack card={card} />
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
            <dd className={styles.equivalent}>{card.street_equivalent}</dd>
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
