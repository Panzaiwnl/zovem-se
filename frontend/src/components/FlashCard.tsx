import type { Card } from '../api/decks'
import { useTexts } from '../features/courses/CourseProvider'
import { SpeakButton } from '../features/voice/SpeakButton'
import { CardTags } from './CardTags'
import styles from './FlashCard.module.css'

interface Props {
  card: Card
  /** Language of the front. */
  lang: string
}

/** One card with its answer. */
export function FlashCard({ card, lang }: Props) {
  return (
    <article className={styles.card}>
      <CardFront card={card} lang={lang} />
      <CardBack card={card} />
    </article>
  )
}

/** A card under study: same size on both sides, with the answer on demand. */
export function StudyCard({ card, lang, revealed, onSpeak }: Props & { revealed: boolean; onSpeak: () => void }) {
  const t = useTexts()
  return (
    // The key restarts the animation on every flip and every card.
    <article key={`${card.id} ${revealed}`} className={`${styles.card} ${styles.study}`}>
      <div className={styles.spoken}>
        <CardFront card={card} lang={lang} />
        <SpeakButton phrase={card.front} onClick={onSpeak} />
      </div>
      {revealed && (
        <>
          <CardBack card={card} />
          {!card.native_reviewed && <p className={styles.unreviewed}>{t.notReviewedShort}</p>}
        </>
      )}
    </article>
  )
}

function CardFront({ card, lang }: Props) {
  return (
    <p className={styles.front} lang={lang}>
      {card.front}
    </p>
  )
}

function CardBack({ card }: { card: Card }) {
  const t = useTexts()
  return (
    <>
      <p className={styles.pronunciation}>{card.pronunciation}</p>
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
