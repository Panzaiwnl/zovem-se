import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchDeckCards, type Card } from '../api/decks'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { CardTags } from '../components/CardTags'
import { useMe, useSaveSettings } from '../features/auth/useAuth'
import { useTexts } from '../features/courses/CourseProvider'
import { RestartDialog } from '../features/study/RestartDialog'
import { soundOf } from '../features/study/sound'
import { SoundExample, SoundsLike } from '../features/study/SoundExample'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { VoiceNote } from '../features/voice/VoiceNote'
import { errorText } from '../i18n'
import styles from './DeckPage.module.css'

export function DeckPage() {
  const t = useTexts()
  const { id = '' } = useParams()
  const client = useQueryClient()
  const deck = useQuery({ queryKey: ['account', 'cards', id], queryFn: () => fetchDeckCards(id) })
  const showProfanity = useMe().data?.settings.show_profanity ?? false
  const save = useSaveSettings()
  const voice = useVoiceSettings()
  const speaker = useSpeaker(deck.data?.target_language ?? '')

  const isOwn = deck.data?.official === false
  const hidden = deck.data?.hidden_count ?? 0
  const hasShownProfanity = showProfanity && deck.data?.cards.some((c) => c.profanity_level >= 2)

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to="/" className={styles.back}>
          {t.backToDecks}
        </Link>
        {deck.isPending && <p role="status">{t.loading}</p>}
        {deck.error && <p role="alert">{errorText(t, deck.error)}</p>}
        {deck.data && (
          <>
            <div className={styles.title}>
              <h1>{deck.data.name}</h1>
              <div className={styles.actions}>
                {isOwn && (
                  <Link to="/fichas/nova" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                    {t.createCard}
                  </Link>
                )}
                {!isOwn && (
                  <Link to={`/treinar/${id}`} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                    {t.practice.start}
                  </Link>
                )}
                <Link to={`/estudar/${id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                  {t.study}
                </Link>
              </div>
            </div>
            {!isOwn && deck.data.cards.some((c) => !c.native_reviewed) && <p className={styles.reviewed}>{t.notReviewed}</p>}

            {(hidden > 0 || hasShownProfanity) && (
              <div className={styles.profanity}>
                {hidden > 0 && <p>{t.hiddenCards(hidden)}</p>}
                <Button
                  variant="quiet"
                  disabled={save.isPending}
                  onClick={() => save.mutate({ show_profanity: !showProfanity })}
                >
                  {showProfanity ? t.hideProfanity : t.showProfanity}
                </Button>
                {save.error && <p role="alert">{errorText(t, save.error)}</p>}
              </div>
            )}

            {isOwn && deck.data.cards.length === 0 && <p className={styles.reviewed}>{t.noOwnCards}</p>}
            <ul className={styles.cards}>
              {deck.data.cards.map((card) => (
                <li key={card.id}>
                  <div className={styles.phrase}>
                    {/* A letter has no button of its own: its voice says the example word. */}
                    {!soundOf(card) && <SpeakButton phrase={card.front} onClick={() => void speaker.read(card, voice.rate)} />}
                    <div>
                      <h2 lang={deck.data.target_language}>{card.front}</h2>
                      {soundOf(card) ? (
                        card.pronunciation && <SoundsLike sound={card.pronunciation} />
                      ) : (
                        <p className={styles.pronunciation}>{card.pronunciation}</p>
                      )}
                      {speaker.last?.card.id === card.id && <VoiceNote outcome={speaker.last.outcome} />}
                    </div>
                  </div>
                  <div className={styles.meaning}>
                    <SoundOrMeaning card={card} lang={deck.data.target_language} onSpeak={() => void speaker.read(card, voice.rate)} />
                    {card.street_equivalent && (
                      <p>
                        <span className={styles.label}>{t.onTheStreet}</span> <strong>{card.street_equivalent}</strong>
                      </p>
                    )}
                    {card.cultural_note && <p className={styles.note}>{card.cultural_note}</p>}
                    <CardTags card={card} />
                    {isOwn && (
                      <Link to={`/baralhos/${id}/fichas/${card.id}`} className={styles.edit} aria-label={`${t.edit}: ${card.front}`}>
                        {t.edit}
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {/* Out of the way, at the end: undoing the day or erasing the deck. */}
            <div className={styles.restart}>
              <RestartDialog
                deck={{ id, name: deck.data.name }}
                onRestart={() => void client.invalidateQueries({ queryKey: ['account'] })}
              />
            </div>
          </>
        )}
      </main>
    </>
  )
}

/** The translation of a phrase, or, for a letter, how it sounds and a word that has it. */
function SoundOrMeaning({ card, lang, onSpeak }: { card: Card; lang: string; onSpeak: () => void }) {
  const sound = soundOf(card)
  if (!sound) return <p>{card.translation}</p>
  return (
    <>
      <p>{sound.explanation}</p>
      <SoundExample sound={sound} lang={lang} onSpeak={onSpeak} />
    </>
  )
}
