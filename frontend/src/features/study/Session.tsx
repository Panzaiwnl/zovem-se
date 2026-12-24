import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Deck } from '../../api/decks'
import type { Grade, StudyQueue } from '../../api/study'
import { Button } from '../../components/Button'
import { StudyAnswer, StudyQuestion } from '../../components/FlashCard'
import { useLead } from '../characters/useLead'
import { useCourse, useTexts } from '../courses/CourseProvider'
import { useMe } from '../auth/useAuth'
import { drillsOf } from '../practice/drills'
import { playEffect } from '../practice/effects'
import { Foot, Paper, RoundContext, RoundTop, Scene, Stage } from '../practice/Scene'
import { useStoryProgress } from '../story/progress'
import { isLocked, sceneOf, seasonOf } from '../story/story'
import { prepare, stopSpeaking } from '../voice/speak'
import { Switch } from '../voice/Switch'
import { useSpeaker, useSpeaking, useVoiceSettings } from '../voice/useVoice'
import { VoiceNote } from '../voice/VoiceNote'
import styles from './Session.module.css'
import { answerFirst, applyResults, memoryLevel, readableDelay, type SessionCard } from './cards'
import { letterDecks, soundOf } from './sound'
import { resolveMode, type StudyMode } from './mode'
import { PatternBox } from './PatternBox'
import { patternOf } from './patterns'
import { useAnswers } from './useAnswers'

const grades: Grade[] = [1, 2, 3, 4]
const tones = [styles.again, styles.hard, styles.good, styles.easy]

interface Props {
  queue: StudyQueue
  /** Undefined while they load. */
  decks: Deck[] | undefined
  mode: StudyMode
  /** What to review and how, below the card. */
  settings: ReactNode
  /** Called once every card is done and every answer is saved. */
  onFinish: () => void
}

export function Session({ queue, decks, mode: chosenMode, settings, onFinish }: Props) {
  const t = useTexts()
  const client = useQueryClient()
  const [cards, setCards] = useState<SessionCard[]>(queue.cards)
  const [revealed, setRevealed] = useState(false)
  const card = cards[0]
  const deck = decks?.find((d) => d.id === card?.deck_id)
  const level = card ? memoryLevel(card) : 0
  // What a letter sounds like cannot be asked the other way around.
  const mode = deck && letterDecks.includes(deck.situation) ? 'read' : resolveMode(chosenMode, level)
  // The voice of a letter says an example word, which belongs to the answer.
  const isSound = card ? soundOf(card) !== null : false
  const region = useRef<HTMLDivElement>(null)
  // Counts the cards shown, because the same one may come twice in a row.
  const [turn, setTurn] = useState(0)
  // Consecutive remembered cards (Good or Easy) in this session.
  const [run, setRun] = useState(0)
  const lang = queue.target_language
  const voice = useVoiceSettings()
  const speaker = useSpeaker(lang)
  const speaking = useSpeaking()
  const lead = useLead(lang)
  const { code } = useCourse()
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
    const nextRun = value >= 3 ? run + 1 : 0
    setRun(nextRun)
    if (value === 1) playEffect('wrong')
    else if (nextRun > 0 && nextRun % 5 === 0) playEffect('streak')
    else if (value >= 3) playEffect('right')
    answers.answer(card.id, value)
    setCards(answerFirst(cards, value))
    setRevealed(false)
    setTurn(turn + 1)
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
  const failed = answers.status === 'failed'
  const pose = !card ? (failed ? 'incentivo' : 'estudar') : revealed || speaking ? 'falar' : asks === 'listen' ? 'ouvindo' : 'duvida'
  const pattern = revealed && card ? patternOf(code, card.front) : undefined
  const drill = revealed && card ? drillsOf(code)[card.front] : undefined
  const from = card && (
    <span className={styles.counters}>
      <span>{t.toReview(cards.length - fresh)}</span>
      <span>{t.newCards(fresh)}</span>
      <span className={styles.memory} aria-label={t.memory[level]}>
        <span className={styles.bars} aria-hidden="true">
          {[1, 2, 3, 4].map((step) => (
            <i key={step} data-on={level >= step || undefined} />
          ))}
        </span>
        {t.memory[level]}
      </span>
      {run >= 3 && <span className={styles.run}>{t.studyStreak(run)}</span>}
    </span>
  )
  const top = (
    <RoundTop back="/" backLabel={t.backToDecks}>
      <progress max={turn + cards.length || 1} value={turn} aria-label={t.studyAll} />
    </RoundTop>
  )
  return (
    <Stage>
      <RoundContext.Provider value={{ who: lead, title: '', from, top }}>
        {/* Focus moves here on every step, so screen readers read the card. */}
        <div ref={region} tabIndex={-1} className={styles.region}>
          <Scene pose={pose}>
            {card ? (
              <div className={styles.question} onClick={revealed ? undefined : reveal}>
                <StudyQuestion card={card} lang={lang} mode={asks} revealed={revealed} onSpeak={() => listen()} />
              </div>
            ) : (
              <p role="status">{failed ? t.unsaved : t.loading}</p>
            )}
          </Scene>
        </div>

        <Paper>
          {failed && (
            <div role="alert" className={styles.unsaved}>
              {card && <p>{t.unsaved}</p>}
              <Button variant="quiet" onClick={() => answers.retry()}>
                {t.retry}
              </Button>
            </div>
          )}
          {card && revealed && (
            <div key={turn} className={styles.answer}>
              <StudyAnswer card={card} lang={lang} isOwn={deck?.official === false} onSpeak={() => listen()} />
              <PatternBox lang={lang} pattern={pattern} drill={drill} />
              {scene && (
                <Link to={`/historia/${scene.episode.id}?passo=${encodeURIComponent(scene.step.id)}`}>{t.story.seeInStory}</Link>
              )}
            </div>
          )}
          {card && (
            <div className={styles.settings}>
              {settings}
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
            </div>
          )}
        </Paper>

        {card && (
          <Foot>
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
              <Button onClick={reveal}>{t.flip}</Button>
            )}
          </Foot>
        )}
      </RoundContext.Provider>
    </Stage>
  )
}
