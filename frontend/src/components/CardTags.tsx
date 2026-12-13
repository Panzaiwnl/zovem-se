import type { Card } from '../api/decks'
import { useTexts } from '../features/courses/CourseProvider'
import styles from './CardTags.module.css'

/** When, where and with whom the phrase can be used. */
export function CardTags({ card }: { card: Card }) {
  const t = useTexts()
  return (
    <ul className={styles.tags}>
      <li className={card.register === 'rua' ? styles.street : styles.plain}>{t.registers[card.register]}</li>
      {card.region !== 'padrao' && (
        <li className={styles.region}>{t.moreCommonIn(t.regions[card.region] ?? card.region)}</li>
      )}
      {card.profanity_level > 1 && <li className={styles.profanity}>{t.profanity[card.profanity_level]}</li>}
    </ul>
  )
}
