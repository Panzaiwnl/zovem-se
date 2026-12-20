import type { Card } from '../../api/decks'
import { useTexts } from '../courses/CourseProvider'
import { SpeakButton } from '../voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../voice/useVoice'
import { VoiceNote } from '../voice/VoiceNote'
import styles from './Vocabulary.module.css'

/** A list of cards to read and hear: the ones of the episode, unless the title says otherwise. */
export function Vocabulary({ cards, lang, title }: { cards: Card[]; lang: string; title?: string }) {
  const t = useTexts()
  const voice = useVoiceSettings()
  const speaker = useSpeaker(lang)
  if (cards.length === 0) return null
  return (
    <section className={styles.vocabulary}>
      <h2>{title ?? t.story.vocabulary}</h2>
      <ul>
        {cards.map((card) => (
          <li key={card.id}>
            <div>
              <p className={styles.front}>
                <span lang={lang}>{card.front}</span> <small>{card.pronunciation}</small>
              </p>
              <p>{card.translation}</p>
              {card.street_equivalent && (
                <p>
                  {t.onTheStreet} <strong>{card.street_equivalent}</strong>
                </p>
              )}
            </div>
            <SpeakButton phrase={card.front} onClick={() => void speaker.read(card, voice.rate)} />
          </li>
        ))}
      </ul>
      <VoiceNote outcome={speaker.last?.outcome} />
    </section>
  )
}
