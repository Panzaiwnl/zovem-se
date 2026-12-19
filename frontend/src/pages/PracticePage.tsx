import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, type PointerEvent, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Card } from '../api/decks'
import { completeLesson, type DeckCards, fetchDeckCards, fetchDecks } from '../api/decks'
import { fetchMistakes } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { useMe } from '../features/auth/useAuth'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { buildPractice, check, compare, type Exercise, fits, joined, saidRight, separator } from '../features/practice/exercises'
import { playEffect } from '../features/practice/effects'
import { canRecognize, useRecognition } from '../features/practice/speech'
import { StoryFirst } from '../features/story/LessonGate'
import { useStoryProgress } from '../features/story/progress'
import { progressKey, seasonOf, storyFirst } from '../features/story/story'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './PracticePage.module.css'

/** How a question went: right at the first try, or not. Accents alone still count. */
type Outcome = { right: boolean; accents?: boolean; heard?: string }

/** Speech recognition wants a region for some languages. */
const recognitionTag = (lang: string) => ({ hr: 'hr-HR', it: 'it-IT' })[lang] ?? lang

/** Questions missed in a lesson come back at its end, except speaking, which not every voice manages. */
const comesBack = (exercise: Exercise) => exercise.kind !== 'speak' && exercise.kind !== 'match'

/**
 * The exercises of a deck. For an official deck they are its lesson, after the
 * episode: one question for every card, the ones missed again at the end, and
 * when it is over the cards of the deck join the daily review. The answers here
 * never grade the cards: that is what the daily review is for.
 */
export function PracticePage() {
  const { code, course, t } = useCourse()
  const { deck: id = '' } = useParams()
  const client = useQueryClient()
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
  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code), enabled: !isMistakes })
  const about = decks.data?.find((d) => d.id === id)
  const lesson = !isMistakes && deck.data?.official === true
  // Kept from before the end, to tell whether the cards are new to the review.
  const [wasDone, setWasDone] = useState<boolean>()
  useEffect(() => {
    if (about && wasDone === undefined) setWasDone(about.lesson_done)
  }, [about, wasDone])
  const story = useStoryProgress(useMe().data?.id ?? '')
  const season = seasonOf(code)
  const episode = lesson ? storyFirst(season, code, about?.situation, story.progress, decks.data) : undefined

  const back = isMistakes ? '/progresso' : lesson ? '/' : `/baralhos/${id}`
  const [round, setRound] = useState(0)
  const exercises = useMemo(
    () => (deck.data ? buildPractice(deck.data.cards, { size: lesson ? Infinity : 8, canSpeak: canRecognize() }) : []),
    // A new round only when asked for one.
    [deck.data, lesson, round],
  )
  // Questions missed in a lesson, asked again after the others.
  const [retries, setRetries] = useState<Exercise[]>([])
  const all = [...exercises, ...retries]
  const [index, setIndex] = useState(0)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])

  const finish = useMutation({
    mutationFn: () => completeLesson(id),
    onSuccess: () => {
      for (const key of ['decks', 'today', 'queue']) void client.invalidateQueries({ queryKey: ['account', key] })
    },
  })
  const exercise = all[index]
  const outcome = outcomes[index]
  const done = deck.data !== undefined && exercises.length > 0 && index >= all.length
  const { mutate: complete, isIdle } = finish
  useEffect(() => {
    if (done && lesson && isIdle) complete()
  }, [done, lesson, isIdle, complete])

  function settle(result: Outcome) {
    if (outcome) return
    // Matching already sounds at each pair.
    if (exercise.kind !== 'match') playEffect(result.right ? 'right' : 'wrong')
    if (lesson && !result.right && comesBack(exercise)) setRetries((r) => [...r, exercise])
    setOutcomes((list) => {
      const next = [...list]
      next[index] = result
      return next
    })
  }

  function advance() {
    if (index + 1 >= all.length) playEffect('finished')
    setIndex(index + 1)
  }

  function again() {
    setRound((r) => r + 1)
    setRetries([])
    setIndex(0)
    setOutcomes([])
    finish.reset()
  }

  // Only the first time through counts for the score.
  const firstTry = outcomes.slice(0, exercises.length).filter((o) => o?.right).length
  const cardTotal = deck.data?.cards.length ?? 0
  const finished = (
    <>
      {finish.isError && (
        <div role="alert">
          <p>{errorText(t, finish.error)}</p>
          <Button onClick={() => finish.mutate()}>{t.retry}</Button>
        </div>
      )}
      {lesson && finish.isSuccess && !wasDone && <p>{t.practice.lessonAdded(cardTotal)}</p>}
      <div className={styles.actions}>
        {lesson ? (
          <Link to="/estudar" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
            {t.practice.goReview}
          </Link>
        ) : (
          <Button onClick={again}>{t.practice.again}</Button>
        )}
        {lesson && <Button variant="quiet" onClick={again}>{t.practice.redo}</Button>}
        <Link to={back} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
          {t.backToDecks}
        </Link>
      </div>
    </>
  )

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to={back} className={styles.back}>
          {lesson ? t.backToDecks : (deck.data?.name ?? t.backToDecks)}
        </Link>
        {deck.isPending && <p role="status">{t.loading}</p>}
        {deck.error && <p role="alert">{errorText(t, deck.error)}</p>}

        {season && episode && course ? (
          <StoryFirst episode={episode} course={course} onSkip={() => story.update(progressKey(season, code, episode), { skipped: true })} />
        ) : (
          <>
            {deck.data && exercises.length === 0 && !lesson && <p>{isMistakes ? t.progress.noMistakes : t.practice.tooFew}</p>}

            {/* Letters have no phrases to practise: the lesson is getting to know them. */}
            {deck.data && exercises.length === 0 && lesson && (
              <section className={styles.done}>
                <h1>{t.practice.lesson(deck.data.name)}</h1>
                {finish.isIdle ? (
                  <>
                    <p>{t.practice.lettersHelp}</p>
                    <ul className={styles.letters} lang={deck.data.target_language}>
                      {deck.data.cards.map((card) => (
                        <li key={card.id}>
                          <strong>{card.front}</strong> <span lang={course?.base_language}>{card.translation}</span>
                        </li>
                      ))}
                    </ul>
                    <div className={styles.actions}>
                      <Button onClick={() => finish.mutate(undefined, { onSuccess: () => playEffect('finished') })}>{t.practice.finishLesson}</Button>
                    </div>
                  </>
                ) : (
                  <>
                    {finish.isSuccess && <h2>{t.practice.lessonDone}</h2>}
                    {finished}
                  </>
                )}
              </section>
            )}

            {exercise && (
              <section className={styles.exercise} aria-labelledby="kind">
                <div className={styles.heading}>
                  {lesson && <p className={styles.kicker}>{t.practice.lesson(deck.data!.name)}</p>}
                  <h1 id="kind">{t.practice.kinds[exercise.kind]}</h1>
                  <progress max={all.length} value={index} aria-label={t.practice.title(deck.data?.name ?? '')} />
                </div>
                <Question key={`${round}-${index}`} exercise={exercise} lang={deck.data!.target_language} outcome={outcome} onSettle={settle} />
                {outcome && (
                  <div className={styles.feedback} role="status" data-right={outcome.right}>
                    <Feedback exercise={exercise} outcome={outcome} lang={deck.data!.target_language} />
                    {lesson && !outcome.right && comesBack(exercise) && <p>{t.practice.comesBack}</p>}
                    <Button onClick={advance} autoFocus>
                      {t.practice.next}
                    </Button>
                  </div>
                )}
              </section>
            )}

            {done && (
              <section className={styles.done}>
                <h1>{lesson ? t.practice.lessonDone : t.practice.done}</h1>
                <p>{t.practice.score(firstTry, exercises.length)}</p>
                {finished}
              </section>
            )}
          </>
        )}
      </main>
    </>
  )
}

interface QuestionProps {
  exercise: Exercise
  lang: string
  outcome?: Outcome
  onSettle: (outcome: Outcome) => void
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
    case 'write':
      return <Write card={exercise.card} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'drag':
      return <Drag exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'fill':
      return <Fill exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
  }
}

/** Writes the phrase from its translation. Japanese may be written as it sounds. */
function Write({ card, lang, outcome, onSettle }: { card: Card; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const [text, setText] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = check(text, card)
    onSettle({ right: result !== 'wrong', accents: result === 'accents' })
  }

  return (
    <form className={styles.write} onSubmit={submit}>
      <p className={styles.prompt}>{card.translation}</p>
      <div className={styles.listen}>
        <input
          lang={lang}
          aria-label={t.writePhrase}
          placeholder={t.writePhrase}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={outcome !== undefined}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <Button type="submit" disabled={outcome !== undefined || text.trim() === ''}>
          {t.check}
        </Button>
      </div>
    </form>
  )
}

/** A word on its way to a gap, under the finger or the mouse. */
interface Dragging {
  word: number
  x: number
  y: number
  fromX: number
  fromY: number
  moved: boolean
}

/**
 * Drags words from the bank into the gaps of the phrase. A tap (or Enter) puts
 * the word in the first empty gap, and a tap on a filled gap empties it.
 */
function Drag({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'drag' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const { card, words, slots, bank } = exercise
  // For each gap, the position in the bank of the word put there.
  const [placed, setPlaced] = useState<(number | undefined)[]>(() => slots.map(() => undefined))
  const [dragging, setDragging] = useState<Dragging>()
  const full = placed.every((p) => p !== undefined)
  const locked = outcome !== undefined

  function put(word: number, gap = placed.findIndex((p) => p === undefined)) {
    if (gap < 0 || locked) return
    setPlaced(placed.map((p, i) => (i === gap ? word : p === word ? undefined : p)))
  }

  function down(event: PointerEvent<HTMLButtonElement>, word: number) {
    if (locked) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setDragging({ word, x: event.clientX, y: event.clientY, fromX: event.clientX, fromY: event.clientY, moved: false })
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (!dragging) return
    const moved = dragging.moved || Math.hypot(event.clientX - dragging.fromX, event.clientY - dragging.fromY) > 6
    setDragging({ ...dragging, x: event.clientX, y: event.clientY, moved })
  }

  function up(event: PointerEvent<HTMLButtonElement>) {
    if (!dragging) return
    setDragging(undefined)
    if (!dragging.moved) return put(dragging.word)
    const gap = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-gap]')
    if (gap) put(dragging.word, Number(gap.getAttribute('data-gap')))
  }

  const space = separator(words)
  return (
    <div className={styles.drag}>
      <p className={styles.prompt}>{card.translation}</p>
      <p className={styles.sentence} lang={lang}>
        {words.map((word, i) => {
          const gap = slots.findIndex((s) => s.at === i)
          const sep = i > 0 ? space : ''
          if (gap < 0) return sep + word
          const slot = slots[gap]
          const filled = placed[gap]
          const result = outcome && filled !== undefined ? (fits(bank[filled], slot.answer) ? 'right' : 'wrong') : undefined
          return (
            <span key={i}>
              {sep}
              {slot.lead}
              <button
                type="button"
                data-gap={gap}
                data-result={result}
                className={styles.slot}
                disabled={locked || filled === undefined}
                onClick={() => setPlaced(placed.map((p, k) => (k === gap ? undefined : p)))}
              >
                {filled === undefined ? '\u00a0' : bank[filled]}
              </button>
              {slot.trail}
            </span>
          )
        })}
      </p>
      <p className={styles.help}>{t.dragHelp}</p>
      <p className={styles.tiles} lang={lang}>
        {bank.map((word, i) => (
          <button
            key={i}
            type="button"
            className={styles.tile}
            data-dragging={dragging?.word === i && dragging.moved ? true : undefined}
            disabled={placed.includes(i) || locked}
            onPointerDown={(e) => down(e, i)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => setDragging(undefined)}
            // Pointers are handled above; a click with no pointer is the keyboard.
            onClick={(e) => e.detail === 0 && put(i)}
          >
            {word}
          </button>
        ))}
      </p>
      {dragging?.moved && (
        <span className={`${styles.tile} ${styles.ghost}`} style={{ left: dragging.x, top: dragging.y }} aria-hidden="true">
          {bank[dragging.word]}
        </span>
      )}
      <div className={styles.actions}>
        <Button variant="quiet" onClick={() => setPlaced(slots.map(() => undefined))} disabled={placed.every((p) => p === undefined) || locked}>
          {t.clear}
        </Button>
        <Button disabled={!full || locked} onClick={() => onSettle({ right: slots.every((slot, k) => fits(bank[placed[k]!], slot.answer)) })}>
          {t.check}
        </Button>
      </div>
    </div>
  )
}

/** Writes the word missing from the phrase. */
function Fill({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'fill' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const [text, setText] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = compare(text, exercise.answer)
    onSettle({ right: result !== 'wrong', accents: result === 'accents' })
  }

  return (
    <form className={styles.fill} onSubmit={submit}>
      <p className={styles.prompt}>{exercise.card.translation}</p>
      <p className={styles.sentence} lang={lang}>
        {exercise.before}
        {exercise.before && ' '}
        <input
          lang={lang}
          aria-label={t.writeWord}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={outcome !== undefined}
          size={Math.max(4, exercise.answer.length + 1)}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        {/^[^\p{L}\p{N}]/u.test(exercise.after) ? '' : ' '}
        {exercise.after}
      </p>
      <div className={styles.actions}>
        <Button type="submit" disabled={outcome !== undefined || text.trim() === ''}>
          {t.check}
        </Button>
      </div>
    </form>
  )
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
      playEffect('right')
      const next = [...matched, front]
      setMatched(next)
      setFront(undefined)
      setWrong(undefined)
      if (next.length === cards.length) onSettle({ right: missed.length === 0 })
    } else {
      playEffect('wrong')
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
