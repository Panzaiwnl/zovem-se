import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Deck } from '../../api/decks'
import type { Grade, StudyQueue } from '../../api/study'
import { Button } from '../../components/Button'
import { StudyCard } from '../../components/FlashCard'
import { CharacterInteraction } from '../characters/CharacterInteraction'
import { castOf } from '../characters/interactions'
import { useLead } from '../characters/useLead'
import { useCourse, useTexts } from '../courses/CourseProvider'
import { useMe } from '../auth/useAuth'
import { useStoryProgress } from '../story/progress'
import { isLocked, sceneOf, seasonOf } from '../story/story'
import { prepare, stopSpeaking } from '../voice/speak'
import { Switch } from '../voice/Switch'
import { useSpeaker, useSpeaking, useVoiceSettings } from '../voice/useVoice'
import { VoiceNote } from '../voice/VoiceNote'
import styles from './Session.module.css'
import { answerFirst, applyResults, readableDelay, type SessionCard } from './cards'
import { letterDecks, soundOf } from './sound'
import { studyCue, studyNext } from './companions'
import type { StudyMode } from './mode'
import { useAnswers } from './useAnswers'

const grades: Grade[] = [1, 2, 3, 4]
const tones = [styles.again, styles.hard, styles.good, styles.easy]

interface Props {
  queue: StudyQueue
  /** Undefined while they load. */
  decks: Deck[] | undefined
  mode: StudyMode
  /** Called once every card is done and every answer is saved. */
  onFinish: () => void
}

export function Session({ queue, decks, mode: chosenMode, onFinish }: Props) {
  const t = useTexts()
  const client = useQueryClient()
  const [cards, setCards] = useState<SessionCard[]>(queue.cards)
  const [revealed, setRevealed] = useState(false)
  const card = cards[0]
  const deck = decks?.find((d) => d.id === card?.deck_id)
  // What a letter sounds like cannot be asked the other way around.
  const mode = deck && letterDecks.includes(deck.situation) ? 'read' : chosenMode
  // The voice of a letter says an example word, which belongs to the answer.
  const isSound = card ? soundOf(card) !== null : false
  const region = useRef<HTMLDivElement>(null)
  // Counts the cards shown, because the same one may come twice in a row.
  const [turn, setTurn] = useState(0)
  const [lastGrade, setLastGrade] = useState<Grade>()
  const lang = queue.target_language
  const voice = useVoiceSettings()
  const speaker = useSpeaker(lang)
  const speaking = useSpeaking()
  const lead = useLead(lang)
  const { code, course } = useCourse()
  const cast = castOf(course)
  // Where the card is said in the story, once the answer shows, if that episode is open.
  const me = useMe().data
  const story = useStoryProgress(me?.id ?? '')
  const season = seasonOf(code)
  const found =
    revealed && card && deck?.official ? sceneOf(season, code, deck.situation, card.front, lang, me?.settings.show_profanity) : undefined
  const scene = found && season && !isLocked(season, code, found.episode, story.progress, decks) ? found : undefined

  const answers = useAnswers((results) => {
    setCards((current) => applyResults(current, results))
    // The counters and stats are read again on the next visit.
    for (const key of ['decks', 'stats', 'today', 'mistakes']) {
      void client.invalidateQueries({ queryKey: ['account', key], refetchType: 'none' })
    }
  })

  // Another way of studying asks the same card again.
  const [askedAs, setAskedAs] = useState(chosenMode)
  if (askedAs !== chosenMode) {
    setAskedAs(chosenMode)
    setRevealed(false)
  }

  // A card that nobody can read aloud is shown instead.
  const isSilent = speaker.last?.card.id === card?.id && speaker.last?.outcome.by === 'nobody'
  const asks = mode === 'listen' && isSilent ? 'read' : mode
  const finished = !card && answers.status === 'idle'
  useEffect(() => {
    if (finished) onFinish()
  }, [finished, onFinish])

  const listen = (rate = voice.rate) => {
    // Hearing the phrase would give away the answer.
    if (card && ((mode !== 'speak' && !isSound) || revealed)) void speaker.read(card, rate)
  }

  // Runs once for each card shown, with the settings of that moment.
  const onShow = useRef(() => {})
  onShow.current = async () => {
    if (!card) return
    if (mode === 'speak' || isSound || (mode === 'read' && !voice.auto)) return
    const outcome = await speaker.read(card, voice.rate)
    if (outcome?.by === 'server' && cards[1]) prepare(cards[1], lang, voice.rate, lead)
  }
  useEffect(() => {
    onShow.current()
    return stopSpeaking
  }, [turn, mode])

  function reveal() {
    setRevealed(true)
    if (card && (mode === 'speak' || isSound) && voice.auto) void speaker.read(card, voice.rate)
    region.current?.focus()
  }

  function grade(value: Grade) {
    if (!card || !revealed) return
    answers.answer(card.id, value)
    setCards(answerFirst(cards, value))
    setRevealed(false)
    setTurn(turn + 1)
    setLastGrade(value)
    region.current?.focus()
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement
      if (event.key === 'Escape') stopSpeaking()
      if (target.closest('dialog, select, textarea, input:not([type=radio])')) return
      if (event.key === ' ') {
        // On a button or link, space already does what it says.
        if (target.closest('button, a')) return
        event.preventDefault()
        if (card && !revealed) reveal()
      } else if (event.key.toLowerCase() === 'o') {
        listen()
      } else if (['1', '2', '3', '4'].includes(event.key)) {
        grade(Number(event.key) as Grade)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const fresh = cards.filter((c) => c.new).length
  return (
    <>
      <div className={styles.top}>
        <p className={styles.counters}>
          <span>{t.toReview(cards.length - fresh)}</span>
          <span>{t.newCards(fresh)}</span>
        </p>
        <CharacterInteraction
          cast={cast}
          cue={studyCue({ turn, grade: lastGrade, revealed, speaking, lead, cast })}
          next={studyNext(cast, lead)}
          className={styles.companions}
        />
      </div>

      {answers.status === 'failed' && (
        <div role="alert" className={styles.unsaved}>
          <p>{t.unsaved}</p>
          <Button variant="quiet" onClick={() => answers.retry()}>
            {t.retry}
          </Button>
        </div>
      )}

      {card ? (
        <>
          {/* Focus moves here on every step, so screen readers read the card. */}
          <div ref={region} tabIndex={-1} className={styles.region} onClick={revealed ? undefined : reveal}>
            <StudyCard card={card} lang={lang} mode={asks} revealed={revealed} isOwn={deck?.official === false} onSpeak={() => listen()} />
          </div>
          {revealed ? (
            <div className={styles.grades}>
              {grades.map((value, i) => (
                <button key={value} type="button" className={tones[i]} onClick={() => grade(value)}>
                  <span>{t.grades[i]}</span>
                  <small>{card.delays ? t.delay(...readableDelay(card.delays[i])) : '…'}</small>
                </button>
              ))}
            </div>
          ) : (
            <div className={styles.flip}>
              <Button onClick={reveal}>{t.flip}</Button>
            </div>
          )}
          {scene && (
            <p className={styles.scene}>
              <Link to={`/historia/${scene.episode.id}?passo=${encodeURIComponent(scene.step.id)}`}>{t.story.seeInStory}</Link>
            </p>
          )}
          <div className={styles.voice}>
            {mode !== 'listen' && (
              <Switch
                label={t.autoRead}
                checked={voice.auto}
                onChange={(auto) => {
                  voice.setAuto(auto)
                  if (auto) listen()
                  else stopSpeaking()
                }}
              />
            )}
            <Switch label={t.slow} checked={voice.slow} onChange={(slow) => listen(voice.setSlow(slow))} />
            <VoiceNote outcome={speaker.last?.outcome} />
          </div>
          <p className={styles.shortcuts}>{t.shortcuts}</p>
        </>
      ) : (
        answers.status !== 'failed' && <p role="status">{t.loading}</p>
      )}
    </>
  )
}
