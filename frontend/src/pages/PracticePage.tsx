import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Card } from '../api/decks'
import { type DeckCards, fetchDeckCards } from '../api/decks'
import { fetchMistakes } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { buildPractice, cardsOf, check, compare, type Exercise, joined, saidRight } from '../features/practice/exercises'
import { canRecognize, useRecognition } from '../features/practice/speech'
import { useAnswers } from '../features/study/useAnswers'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './PracticePage.module.css'

/** How a question went: right at the first try, or not. Accents alone still count. */
type Outcome = { right: boolean; accents?: boolean; heard?: string }

/** Speech recognition wants a region for some languages. */
const recognitionTag = (lang: string) => ({ hr: 'hr-HR', it: 'it-IT' })[lang] ?? lang

/**
 * A short round of mixed questions on one deck. Each first answer counts for
 * its card, like a review, so practising also moves the cards along.
 */
export function PracticePage() {
  const { code, course, t } = useCourse()
  const { deck: id = '' } = useParams()
  // "erros" is not a deck: it is the cards of the course answered wrong lately.
  const isMistakes = id === 'erros'
  const deck = useQuery({
    queryKey: ['account', isMistakes ? 'mistakes' : 'cards', isMistakes ? code : id],
    queryFn: isMistakes
      ? async (): Promise<DeckCards> => ({
          id,
          name: t.progress.mistakes,
          official: true,
          target_language: course?.target_language ?? '',
          cards: (await fetchMistakes(code)).cards,
          hidden_count: 0,
        })
      : () => fetchDeckCards(id),
    enabled: !isMistakes || course !== undefined,
  })
  const back = isMistakes ? '/progresso' : `/baralhos/${id}`
  const [round, setRound] = useState(0)
  const exercises = useMemo(
    () => (deck.data ? buildPractice(deck.data.cards, { canSpeak: canRecognize() }) : []),
    // A new round only when asked for one.
    [deck.data, round],
  )
  const [index, setIndex] = useState(0)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const { answer } = useAnswers(() => undefined)

  const exercise = exercises[index]
  const outcome = outcomes[index]
  const done = deck.data !== undefined && index >= exercises.length

  function settle(result: Outcome, graded = cardsOf(exercise).map(() => result.right)) {
    if (outcome) return
    cardsOf(exercise).forEach((card, i) => answer(card.id, graded[i] ? 3 : 1))
    setOutcomes((all) => {
      const next = [...all]
      next[index] = result
      return next
    })
  }

  function again() {
    setRound((r) => r + 1)
    setIndex(0)
    setOutcomes([])
  }

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to={back} className={styles.back}>
          {deck.data?.name ?? t.backToDecks}
        </Link>
        {deck.isPending && <p role="status">{t.loading}</p>}
        {deck.error && <p role="alert">{errorText(t, deck.error)}</p>}
        {deck.data && exercises.length === 0 && <p>{isMistakes ? t.progress.noMistakes : t.practice.tooFew}</p>}

        {exercise && (
          <section className={styles.exercise} aria-labelledby="kind">
            <div className={styles.heading}>
              <h1 id="kind">{t.practice.kinds[exercise.kind]}</h1>
              <progress max={exercises.length} value={index} aria-label={t.practice.title(deck.data?.name ?? '')} />
            </div>
            <Question key={`${round}-${index}`} exercise={exercise} lang={deck.data!.target_language} outcome={outcome} onSettle={settle} />
            {outcome && (
              <div className={styles.feedback} role="status" data-right={outcome.right}>
                <Feedback exercise={exercise} outcome={outcome} lang={deck.data!.target_language} />
                <Button onClick={() => setIndex(index + 1)} autoFocus>
                  {t.practice.next}
                </Button>
              </div>
            )}
          </section>
        )}

        {done && exercises.length > 0 && (
          <section className={styles.done}>
            <h1>{t.practice.done}</h1>
            <p>{t.practice.score(outcomes.filter((o) => o?.right).length, exercises.length)}</p>
            <div className={styles.actions}>
              <Button onClick={again}>{t.practice.again}</Button>
              <Link to={back} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                {t.backToDecks}
              </Link>
            </div>
          </section>
        )}
      </main>
    </>
  )
}

interface QuestionProps {
  exercise: Exercise
  lang: string
  outcome?: Outcome
  onSettle: (outcome: Outcome, graded?: boolean[]) => void
}

function Question({ exercise, lang, outcome, onSettle }: QuestionProps) {
  switch (exercise.kind) {
    case 'listen':
      return <Listen card={exercise.card} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'order':
      return <Order card={exercise.card} words={exercise.words} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'gap':
      return <Gap exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'match':
      return <Match cards={exercise.cards} translations={exercise.translations} lang={lang} onSettle={onSettle} />
    case 'speak':
      return <Speak card={exercise.card} lang={lang} outcome={outcome} onSettle={onSettle} />
  }
}

/** Plays the card in the voice of whoever says it. */
function useHear(lang: string) {
  const speaker = useSpeaker(lang)
  const voice = useVoiceSettings()
  return (card: Card) => void speaker.read(card, voice.rate)
}

function Listen({ card, lang, outcome, onSettle }: { card: Card; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const hear = useHear(lang)
  const [text, setText] = useState('')
  // Heard once on arrival; the button plays it again.
  useEffect(() => hear(card), [card.id])

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = check(text, card)
    onSettle({ right: result !== 'wrong', accents: result === 'accents' })
  }

  return (
    <form className={styles.listen} onSubmit={submit}>
      <SpeakButton onClick={() => hear(card)} />
      <input
        lang={lang}
        aria-label={t.write}
        placeholder={t.write}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={outcome !== undefined}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <Button type="submit" disabled={outcome !== undefined || text.trim() === ''}>
        {t.check}
      </Button>
    </form>
  )
}

function Order({ card, words, lang, outcome, onSettle }: { card: Card; words: string[]; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  // Positions in `words`, in the order chosen.
  const [chosen, setChosen] = useState<number[]>([])
  const full = chosen.length === words.length

  return (
    <div className={styles.order}>
      <p className={styles.prompt}>{card.translation}</p>
      <p className={styles.line} lang={lang} aria-live="polite">
        {chosen.map((i) => (
          <button key={i} type="button" className={styles.tile} disabled={outcome !== undefined} onClick={() => setChosen(chosen.filter((c) => c !== i))}>
            {words[i]}
          </button>
        ))}
      </p>
      <p className={styles.tiles} lang={lang}>
        {words.map((word, i) => (
          <button key={i} type="button" className={styles.tile} disabled={chosen.includes(i) || outcome !== undefined} onClick={() => setChosen([...chosen, i])}>
            {word}
          </button>
        ))}
      </p>
      <div className={styles.actions}>
        <Button variant="quiet" onClick={() => setChosen([])} disabled={chosen.length === 0 || outcome !== undefined}>
          {t.clear}
        </Button>
        <Button
          disabled={!full || outcome !== undefined}
          onClick={() => onSettle({ right: compare(joined(chosen.map((i) => words[i])), card.front) === 'right' })}
        >
          {t.check}
        </Button>
      </div>
    </div>
  )
}

function Gap({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'gap' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const [picked, setPicked] = useState<string>()
  return (
    <div className={styles.gap}>
      <p className={styles.prompt}>{exercise.card.translation}</p>
      <p className={styles.sentence} lang={lang}>
        {exercise.before} <span className={styles.blank}>{picked ?? '____'}</span>
        {/^[^\p{L}\p{N}]/u.test(exercise.after) ? '' : ' '}
        {exercise.after}
      </p>
      <ul className={styles.options}>
        {exercise.options.map((option) => (
          <li key={option}>
            <button
              type="button"
              lang={lang}
              data-result={outcome && (option === exercise.answer ? 'right' : option === picked ? 'wrong' : undefined)}
              disabled={outcome !== undefined}
              onClick={() => {
                setPicked(option)
                onSettle({ right: option === exercise.answer })
              }}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Match({ cards, translations, lang, onSettle }: { cards: Card[]; translations: string[]; lang: string; onSettle: QuestionProps['onSettle'] }) {
  const [front, setFront] = useState<number>()
  const [matched, setMatched] = useState<number[]>([])
  const [missed, setMissed] = useState<number[]>([])
  const [wrong, setWrong] = useState<string>()

  function pick(translation: string) {
    if (front === undefined) return
    if (cards[front].translation === translation) {
      const next = [...matched, front]
      setMatched(next)
      setFront(undefined)
      setWrong(undefined)
      if (next.length === cards.length) onSettle({ right: missed.length === 0 }, cards.map((_, i) => !missed.includes(i)))
    } else {
      setMissed(missed.includes(front) ? missed : [...missed, front])
      setWrong(translation)
    }
  }

  return (
    <div className={styles.match}>
      <ul>
        {cards.map((card, i) => (
          <li key={card.id}>
            <button type="button" lang={lang} aria-pressed={front === i} disabled={matched.includes(i)} onClick={() => setFront(i)}>
              {card.front}
            </button>
          </li>
        ))}
      </ul>
      <ul>
        {translations.map((translation) => {
          const done = matched.some((i) => cards[i].translation === translation)
          return (
            <li key={translation}>
              <button type="button" data-result={done ? 'right' : wrong === translation ? 'wrong' : undefined} disabled={done} onClick={() => pick(translation)}>
                {translation}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Speak({ card, lang, outcome, onSettle }: { card: Card; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const { listen, listening } = useRecognition(recognitionTag(lang))
  const [silent, setSilent] = useState(false)

  async function speak() {
    setSilent(false)
    const heard = await listen()
    if (heard.length === 0) return setSilent(true)
    const best = heard.find((h) => saidRight(h, card.front)) ?? heard[0]
    onSettle({ right: saidRight(best, card.front), heard: best })
  }

  return (
    <div className={styles.speak}>
      <p className={styles.prompt}>{t.say(card.translation)}</p>
      <div className={styles.actions}>
        <Button onClick={() => void speak()} disabled={listening || outcome !== undefined} aria-live="polite">
          {listening ? t.listening : t.speakNow}
        </Button>
        {!outcome && (
          <Button variant="quiet" onClick={() => onSettle({ right: false })}>
            {t.skip}
          </Button>
        )}
      </div>
      {silent && <p role="alert">{t.notHeard}</p>}
    </div>
  )
}

function Feedback({ exercise, outcome, lang }: { exercise: Exercise; outcome: Outcome; lang: string }) {
  const t = useTexts().practice
  const hear = useHear(lang)
  if (exercise.kind === 'match') return <p><strong>{outcome.right ? t.right : t.wrong}</strong></p>
  const card = exercise.card
  return (
    <>
      {outcome.heard && <p>{t.heard(outcome.heard)}</p>}
      <p>
        <strong>{outcome.accents ? t.accents : outcome.right ? t.right : t.wrong}</strong>
      </p>
      <p className={styles.answer}>
        <SpeakButton phrase={card.front} onClick={() => hear(card)} />
        <span lang={lang}>{card.front}</span>
      </p>
      <p className={styles.translation}>{card.translation}</p>
    </>
  )
}
