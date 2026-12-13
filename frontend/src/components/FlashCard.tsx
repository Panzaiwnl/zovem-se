import styles from './FlashCard.module.css'

export interface FlashCardData {
  front: string
  lang: string
  pronunciation: string
  translation: string
  streetEquivalent?: string
  tags: { label: string; tone: 'street' | 'region' }[]
}

/** One card. The answer side only exists once `revealed`. */
export function FlashCard({ card, revealed }: { card: FlashCardData; revealed: boolean }) {
  return (
    <article className={styles.card}>
      <p className={styles.front} lang={card.lang}>
        {card.front}
      </p>
      {revealed && (
        <div className={styles.back}>
          <p className={styles.pronunciation}>{card.pronunciation}</p>
          <dl>
            <div>
              <dt>Tradução</dt>
              <dd>{card.translation}</dd>
            </div>
            {card.streetEquivalent && (
              <div>
                <dt>Na rua</dt>
                <dd className={styles.equivalent}>{card.streetEquivalent}</dd>
              </div>
            )}
          </dl>
          <ul className={styles.tags}>
            {card.tags.map((tag) => (
              <li key={tag.label} className={styles[tag.tone]}>
                {tag.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
