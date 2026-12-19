import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, type PointerEvent, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Card, Deck } from '../api/decks'
import { completeLesson, type DeckCards, fetchDeckCards, fetchDecks } from '../api/decks'
import { fetchMistakes } from '../api/study'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { CardTags } from '../components/CardTags'
import { CityPattern } from '../components/CityPattern'
import { Icon } from '../components/Icon'
import { useMe } from '../features/auth/useAuth'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { lessonOver } from '../features/path/stop'
import { buildPractice, check, compare, type Exercise, fits, joined, saidRight, separator } from '../features/practice/exercises'
import { drillsOf } from '../features/practice/drills'
import { playEffect } from '../features/practice/effects'
import { canRecognize, useRecognition } from '../features/practice/speech'
import { StoryFirst } from '../features/story/LessonGate'
import { useStoryProgress } from '../features/story/progress'
import { dialoguesOf, isLocked, progressKey, sceneOf, seasonOf, storyFirst } from '../features/story/story'
import { letterDecks } from '../features/study/sound'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './PracticePage.module.css'

/** How a question went: right at the first try, or not. Accents alone still count. */
type Outcome = { right: boolean; accents?: boolean; heard?: string; gaveUp?: boolean }

/** Speech recognition wants a region for some languages. */
const recognitionTag = (lang: string) => ({ hr: 'hr-HR', it: 'it-IT' })[lang] ?? lang

/** Questions missed in a lesson come back at its end, except speaking, which not every voice manages. */
const comesBack = (exercise: Exercise) => exercise.kind !== 'speak' && exercise.kind !== 'match'

/**
 * The exercises of a deck. For an official deck whose lesson is still ahead,
 * they are its lesson, after the episode: one question for every card, the ones
 * missed again at the end, and when it is over the cards join the daily review.
 * Once the lesson is done, practising runs a quick 8-question round, with an
 * option to redo the full lesson. Answers here never grade the cards.
 */
export function PracticePage() {
  const { code, course, t } = useCourse()
  const { deck: id = '' } = useParams()
  const client = useQueryClient()
  const me = useMe().data
  const showProfanity = me?.settings.show_profanity ?? false
  // "erros" and "rua" are special practice pools across the course, not single decks.
  const isMistakes = id === 'erros'
  const isStreet = id === 'rua'
  const isSpecial = isMistakes || isStreet

  const decks = useQuery({ queryKey: ['account', 'decks', code], queryFn: () => fetchDecks(code), enabled: !isMistakes })
  const streetDecks = useMemo(
    () => (decks.data ?? []).filter((d) => d.official === false || (lessonOver(d) && !letterDecks.includes(d.situation))),
    [decks.data],
  )
  const streetKey = streetDecks.map((d) => d.id).join(',')

  const deck = useQuery({
    queryKey: isMistakes ? ['account', 'mistakes', code] : isStreet ? ['account', 'street', code, streetKey] : ['account', 'cards', id],
    queryFn: isMistakes
      ? async (): Promise<DeckCards> => ({
          id,
          name: t.progress.mistakes,
          official: true,
          target_language: course?.target_language ?? '',
          cards: (await fetchMistakes(code)).cards,
          hidden_count: 0,
        })
      : isStreet
        ? async (): Promise<DeckCards> => {
            const loaded = await Promise.all(streetDecks.map((d) => fetchDeckCards(d.id)))
            return {
              id,
              name: t.progress.street,
              official: true,
              target_language: course?.target_language ?? '',
              cards: loaded.flatMap((d) => d.cards).filter((c) => c.register === 'rua'),
              hidden_count: 0,
            }
          }
        : () => fetchDeckCards(id),
    enabled: isMistakes ? course !== undefined : isStreet ? course !== undefined && decks.data !== undefined : true,
  })

  const [fullLesson, setFullLesson] = useState(false)

  const about = !isSpecial ? decks.data?.find((d) => d.id === id) : undefined
  const waitingDecks = !isSpecial && deck.data?.official === true && decks.isPending
  // Kept as it was on arrival: finishing the lesson must not turn its last screen into a quick round.
  const [arrival, setArrival] = useState<Deck>()
  if (about && arrival?.id !== about.id) setArrival(about)
  const before = arrival?.id === id ? arrival : about
  const alreadyDone = before ? lessonOver(before) : false
  // Letters have no questions for a quick round: they are always shown as the lesson.
  const isLetters = about !== undefined && letterDecks.includes(about.situation)
  const lesson = !isSpecial && deck.data?.official === true && (!alreadyDone || fullLesson || isLetters)
  // Whether the cards were already in the review.
  const wasDone = before?.lesson_done

  const story = useStoryProgress(me?.id ?? '')
  const season = seasonOf(code)
  const episode = lesson && !alreadyDone ? storyFirst(season, code, about?.situation, story.progress, decks.data) : undefined

  const dialogues = useMemo(() => {
    if (!season || !course) return []
    const relevant = isSpecial
      ? season.episodes.filter((e) => !isLocked(season, code, e, story.progress, decks.data))
      : season.episodes.filter((e) => about && e.situation === about.situation)
    return dialoguesOf(relevant, code, course.target_language, course.base_language, showProfanity)
  }, [season, course, isSpecial, code, story.progress, decks.data, about, showProfanity])

  const back = isMistakes ? '/progresso' : isStreet ? '/' : lesson ? '/' : `/baralhos/${id}`
  const [round, setRound] = useState(0)
  const exercises = useMemo(
    () =>
      deck.data && !waitingDecks
        ? buildPractice(deck.data.cards, { size: lesson ? Infinity : 8, canSpeak: canRecognize(), dialogues, drills: drillsOf(code) })
        : [],
    // A new round only when asked for one, or when mode settles.
    [deck.data, waitingDecks, lesson, round],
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
  const done = deck.data !== undefined && !waitingDecks && exercises.length > 0 && index >= all.length
  const { mutate: complete, isIdle, reset: resetFinish } = finish
  useEffect(() => {
    setFullLesson(false)
    setRetries([])
    setIndex(0)
    setOutcomes([])
    resetFinish()
  }, [id, resetFinish])
  useEffect(() => {
    if (done && lesson && isIdle) complete()
  }, [done, lesson, isIdle, complete])

  function settle(result: Outcome) {
    if (outcome) return
    // Matching already sounds at each pair, unless settled by giving up.
    if (exercise.kind !== 'match' || result.gaveUp) playEffect(result.right ? 'right' : 'wrong')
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

  function startFullLesson() {
    setFullLesson(true)
    setRound((r) => r + 1)
    setRetries([])
    setIndex(0)
    setOutcomes([])
    finish.reset()
  }

  // Number keys 1-4 pick visible multiple-choice options when not typing in a field.
  useEffect(() => {
    if (!exercise || outcome !== undefined) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (!['1', '2', '3', '4'].includes(event.key)) return
      const options = document.querySelectorAll<HTMLButtonElement>('[data-choice-option]:not(:disabled)')
      const chosen = options[Number(event.key) - 1]
      if (chosen) {
        event.preventDefault()
        chosen.click()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [exercise, outcome])

  const canRedoFullLesson = !isSpecial && !isLetters && deck.data?.official === true && alreadyDone && !fullLesson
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
        {canRedoFullLesson && (
          <Button variant="quiet" onClick={startFullLesson}>
            {t.practice.redoLesson}
          </Button>
        )}
        <Link to={back} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
          {t.backToDecks}
        </Link>
      </div>
    </>
  )

  const loading = deck.isPending || waitingDecks || (isStreet && decks.isPending)
  const emptyMessage = isMistakes ? t.progress.noMistakes : isStreet ? t.progress.noStreet : t.practice.tooFew

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to={back} className={styles.back}>
          {lesson || isStreet ? t.backToDecks : (deck.data?.name ?? t.backToDecks)}
        </Link>
        {loading && <p role="status">{t.loading}</p>}
        {deck.error && <p role="alert">{errorText(t, deck.error)}</p>}
        {isStreet && decks.error && <p role="alert">{errorText(t, decks.error)}</p>}

        {season && episode && course ? (
          <StoryFirst episode={episode} course={course} onSkip={() => story.update(progressKey(season, code, episode), { skipped: true })} />
        ) : (
          !loading && (
            <>
              {deck.data && exercises.length === 0 && !lesson && <p>{emptyMessage}</p>}

              {/* Letters have no phrases to practise: the lesson is getting to know them. */}
              {deck.data && exercises.length === 0 && lesson && (
                <section className={styles.done}>
                  <div className={styles.strip} aria-hidden="true">
                    <CityPattern className={styles.pattern} />
                  </div>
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
                  <div className={styles.strip} aria-hidden="true">
                    <CityPattern className={styles.pattern} />
                  </div>
                  <div className={styles.heading}>
                    <div className={styles.headingTop}>
                      {lesson ? (
                        <p className={styles.kicker}>{t.practice.lesson(deck.data!.name)}</p>
                      ) : (
                        <p className={styles.kicker}>
                          <Icon name={isStreet ? 'street' : 'practice'} size={2} /> {isStreet ? t.progress.street : t.practice.quickPractice}
                        </p>
                      )}
                      {canRedoFullLesson && (
                        <button type="button" className={styles.modeSwitch} onClick={startFullLesson}>
                          {t.practice.redoLesson}
                        </button>
                      )}
                    </div>
                    <h1 id="kind">{t.practice.kinds[exercise.kind]}</h1>
                    <progress max={all.length} value={index} aria-label={t.practice.title(deck.data?.name ?? '')} />
                  </div>
                  <Question
                    key={`${round}-${index}`}
                    exercise={exercise}
                    cards={deck.data!.cards}
                    lang={deck.data!.target_language}
                    outcome={outcome}
                    onSettle={settle}
                  />
                  {!outcome && exercise.kind !== 'speak' && (
                    <div className={styles.actions}>
                      <Button variant="quiet" onClick={() => settle({ right: false, gaveUp: true })}>
                        {t.practice.dontKnow}
                      </Button>
                    </div>
                  )}
                  {outcome && (
                    <div className={styles.feedback} role="status" data-right={outcome.right}>
                      <Feedback
                        exercise={exercise}
                        outcome={outcome}
                        lang={deck.data!.target_language}
                        decks={decks.data}
                        about={about}
                      />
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
                  <div className={styles.strip} aria-hidden="true">
                    <CityPattern className={styles.pattern} />
                  </div>
                  <Icon name="done" size={4} />
                  <h1>{lesson ? t.practice.lessonDone : t.practice.done}</h1>
                  <p>{t.practice.score(firstTry, exercises.length)}</p>
                  {finished}
                </section>
              )}
            </>
          )
        )}
      </main>
    </>
  )
}

interface QuestionProps {
  exercise: Exercise
  cards: Card[]
  lang: string
  outcome?: Outcome
  onSettle: (outcome: Outcome) => void
}

function Question({ exercise, cards, lang, outcome, onSettle }: QuestionProps) {
  switch (exercise.kind) {
    case 'listen':
      return <Listen card={exercise.card} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'order':
      return <Order card={exercise.card} words={exercise.words} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'gap':
    case 'form':
      return <Gap exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'match':
      return <Match cards={exercise.cards} translations={exercise.translations} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'speak':
      return <Speak card={exercise.card} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'write':
      return <Write card={exercise.card} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'drag':
      return <Drag exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'fill':
    case 'inflect':
      return <Fill exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'reply':
      return <Reply exercise={exercise} cards={cards} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'tone':
      return <Tone exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'slang':
      return <Slang exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'ear':
      return <Ear exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
  }
}

/** Shows street/region stamps and slang equivalent without using <ul>/<li>, keeping listitems solely for options. */
function StreetPrompt({ card }: { card: Card }) {
  const t = useTexts()
  const hasDistinctSlang = Boolean(card.street_equivalent && compare(card.street_equivalent, card.translation) === 'wrong')
  const showRegister = card.register !== 'neutro'
  const showRegion = card.region !== 'padrao'
  return (
    <div className={styles.promptBlock}>
      {(showRegister || showRegion) && (
        <p className={styles.stamps}>
          {showRegister && (
            <span className={card.register === 'rua' ? styles.stampStreet : styles.stampFormal}>
              {t.registers[card.register]}
            </span>
          )}
          {showRegion && <span className={styles.stampRegion}>{t.regions[card.region] ?? card.region}</span>}
        </p>
      )}
      {hasDistinctSlang ? (
        <>
          <p className={styles.streetPrompt}>
            <span className={styles.streetBadge}>{t.onTheStreet}</span> “{card.street_equivalent}”
          </p>
          <p className={styles.literalPrompt}>
            {t.practice.literal}: {card.translation}
          </p>
        </>
      ) : (
        <p className={styles.prompt}>{card.translation}</p>
      )}
    </div>
  )
}

/** Multiple-choice list shared by gap, reply, tone, slang and ear. */
function ChoiceOptions({
  options,
  answer,
  lang,
  outcome,
  onSettle,
}: {
  options: string[]
  answer: string
  lang?: string
  outcome?: Outcome
  onSettle: QuestionProps['onSettle']
}) {
  const [picked, setPicked] = useState<string>()
  return (
    <ul className={styles.options}>
      {options.map((option) => (
        <li key={option}>
          <button
            type="button"
            lang={lang}
            data-choice-option
            data-result={outcome && (option === answer ? 'right' : option === picked ? 'wrong' : undefined)}
            disabled={outcome !== undefined}
            onClick={() => {
              setPicked(option)
              onSettle({ right: option === answer })
            }}
          >
            {option}
          </button>
        </li>
      ))}
    </ul>
  )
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
      <StreetPrompt card={card} />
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
      <StreetPrompt card={card} />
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
                aria-label={filled === undefined ? t.writeWord : bank[filled]}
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
            data-used={placed.includes(i) || undefined}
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
function Fill({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'fill' | 'inflect' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const [text, setText] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = compare(text, exercise.answer)
    onSettle({ right: result !== 'wrong', accents: result === 'accents' })
  }

  return (
    <form className={styles.fill} onSubmit={submit}>
      <StreetPrompt card={exercise.card} />
      {exercise.kind === 'inflect' && (
        <p className={styles.help}>
          {t.startFrom} <strong lang={lang}>{exercise.base}</strong>
        </p>
      )}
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
  return (card: Card, rate = voice.rate) => void speaker.read(card, rate)
}

function Listen({ card, lang, outcome, onSettle }: { card: Card; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const speaker = useSpeaker(lang)
  const voice = useVoiceSettings()
  const [text, setText] = useState('')
  const isSilent = speaker.last?.card.id === card.id && speaker.last?.outcome.by === 'nobody'
  // Heard once on arrival; the button plays it again.
  useEffect(() => {
    void speaker.read(card, voice.rate)
  }, [card.id])

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = check(text, card)
    onSettle({ right: result !== 'wrong', accents: result === 'accents' })
  }

  return (
    <form className={styles.write} onSubmit={submit}>
      {isSilent && (
        <p className={styles.sentence} lang={lang}>
          {card.pronunciation || card.front}
        </p>
      )}
      <div className={styles.listen}>
        <SpeakButton onClick={() => void speaker.read(card, voice.rate)} />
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
      </div>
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
      <StreetPrompt card={card} />
      <p className={styles.line} lang={lang} aria-live="polite">
        {chosen.map((i) => (
          <button key={i} type="button" className={styles.tile} disabled={outcome !== undefined} onClick={() => setChosen(chosen.filter((c) => c !== i))}>
            {words[i]}
          </button>
        ))}
      </p>
      <p className={styles.tiles} lang={lang}>
        {words.map((word, i) => (
          <button
            key={i}
            type="button"
            className={styles.tile}
            data-used={chosen.includes(i) || undefined}
            disabled={chosen.includes(i) || outcome !== undefined}
            onClick={() => setChosen([...chosen, i])}
          >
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

function Gap({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'gap' | 'form' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const [picked, setPicked] = useState<string>()
  return (
    <div className={styles.gap}>
      <StreetPrompt card={exercise.card} />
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
              data-choice-option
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

/** Picks the reply that fits right after a line from the story. */
function Reply({
  exercise,
  cards,
  lang,
  outcome,
  onSettle,
}: {
  exercise: Extract<Exercise, { kind: 'reply' }>
  cards: Card[]
  lang: string
  outcome?: Outcome
  onSettle: QuestionProps['onSettle']
}) {
  const tp = useTexts().practice
  const hear = useHear(lang)
  const spokenPrompt = cards.find((c) => compare(c.front, exercise.line) === 'right')
  return (
    <div className={styles.gap}>
      <div className={styles.sceneLine}>
        <p className={styles.sceneLabel}>{tp.saidToYou}</p>
        <p className={styles.sentence} lang={lang}>
          {spokenPrompt && <SpeakButton phrase={spokenPrompt.front} onClick={() => hear(spokenPrompt)} />}
          <span>“{exercise.line}”</span>
        </p>
        <p className={styles.literalPrompt}>{exercise.lineTranslation}</p>
      </div>
      <p className={styles.prompt}>{tp.howToReply}</p>
      <ChoiceOptions options={exercise.options} answer={exercise.answer} lang={lang} outcome={outcome} onSettle={onSettle} />
    </div>
  )
}

/** Picks the phrase that matches the requested social tone (street vs formal), hiding CardTags until answered. */
function Tone({
  exercise,
  lang,
  outcome,
  onSettle,
}: {
  exercise: Extract<Exercise, { kind: 'tone' }>
  lang: string
  outcome?: Outcome
  onSettle: QuestionProps['onSettle']
}) {
  const tp = useTexts().practice
  return (
    <div className={styles.gap}>
      <p className={styles.stamps}>
        <span className={exercise.register === 'rua' ? styles.stampStreet : styles.stampFormal}>
          {exercise.register === 'rua' ? tp.toneStreet : tp.toneFormal}
        </span>
      </p>
      <p className={styles.streetPrompt}>{tp.tonePrompt(exercise.meaning)}</p>
      <ChoiceOptions options={exercise.options} answer={exercise.answer} lang={lang} outcome={outcome} onSettle={onSettle} />
    </div>
  )
}

/** Picks the street-slang equivalent of a target phrase. */
function Slang({
  exercise,
  lang,
  outcome,
  onSettle,
}: {
  exercise: Extract<Exercise, { kind: 'slang' }>
  lang: string
  outcome?: Outcome
  onSettle: QuestionProps['onSettle']
}) {
  const t = useTexts()
  const tp = t.practice
  const hear = useHear(lang)
  const voice = useVoiceSettings()
  useEffect(() => {
    if (voice.auto) hear(exercise.card)
  }, [exercise.card.id])

  return (
    <div className={styles.gap}>
      {exercise.card.region !== 'padrao' && (
        <p className={styles.stamps}>
          <span className={styles.stampRegion}>{t.regions[exercise.card.region] ?? exercise.card.region}</span>
        </p>
      )}
      <div className={styles.sceneLine}>
        <p className={styles.sentence} lang={lang}>
          <SpeakButton phrase={exercise.card.front} onClick={() => hear(exercise.card)} />
          <span>“{exercise.card.front}”</span>
        </p>
      </div>
      <p className={styles.prompt}>{tp.slangPrompt}</p>
      <ChoiceOptions options={exercise.options} answer={exercise.answer} outcome={outcome} onSettle={onSettle} />
    </div>
  )
}

/** Audio-only comprehension with normal and slow replay buttons. */
function Ear({
  exercise,
  lang,
  outcome,
  onSettle,
}: {
  exercise: Extract<Exercise, { kind: 'ear' }>
  lang: string
  outcome?: Outcome
  onSettle: QuestionProps['onSettle']
}) {
  const tp = useTexts().practice
  const speaker = useSpeaker(lang)
  const voice = useVoiceSettings()
  const slowRate = Math.min(voice.rate, 0.75)
  const isSilent = speaker.last?.card.id === exercise.card.id && speaker.last?.outcome.by === 'nobody'

  useEffect(() => {
    void speaker.read(exercise.card, voice.rate)
  }, [exercise.card.id])

  return (
    <div className={styles.gap}>
      <div className={styles.earControls}>
        <Button variant="quiet" onClick={() => void speaker.read(exercise.card, voice.rate)}>
          <span aria-hidden="true">🔊</span> {tp.hearNormal}
        </Button>
        <Button variant="quiet" onClick={() => void speaker.read(exercise.card, slowRate)}>
          <span aria-hidden="true">🐢</span> {tp.hearSlow}
        </Button>
      </div>
      {isSilent && (
        <p className={styles.sentence} lang={lang}>
          {exercise.card.pronunciation || exercise.card.front}
        </p>
      )}
      <p className={styles.prompt}>{tp.earPrompt}</p>
      <ChoiceOptions options={exercise.options} answer={exercise.answer} outcome={outcome} onSettle={onSettle} />
    </div>
  )
}

function Match({
  cards,
  translations,
  lang,
  outcome,
  onSettle,
}: {
  cards: Card[]
  translations: string[]
  lang: string
  outcome?: Outcome
  onSettle: QuestionProps['onSettle']
}) {
  const [front, setFront] = useState<number>()
  const [matched, setMatched] = useState<number[]>([])
  const [missed, setMissed] = useState<number[]>([])
  const [wrong, setWrong] = useState<string>()
  const locked = outcome !== undefined

  function pick(translation: string) {
    if (locked || front === undefined) return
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
            <button
              type="button"
              lang={lang}
              aria-pressed={front === i}
              data-result={matched.includes(i) ? 'right' : undefined}
              disabled={locked || matched.includes(i)}
              onClick={() => setFront(i)}
            >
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
              <button
                type="button"
                data-result={done ? 'right' : wrong === translation ? 'wrong' : undefined}
                disabled={locked || done}
                onClick={() => pick(translation)}
              >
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
  const { listen, stop, listening } = useRecognition(recognitionTag(lang))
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
      <p className={styles.prompt}>{t.say(card.street_equivalent || card.translation)}</p>
      <div className={styles.actions}>
        <Button onClick={() => void speak()} disabled={listening || outcome !== undefined} aria-live="polite">
          {listening ? t.listening : t.speakNow}
        </Button>
        {!outcome && (
          <Button
            variant="quiet"
            onClick={() => {
              stop()
              setSilent(false)
              onSettle({ right: false })
            }}
          >
            {t.skip}
          </Button>
        )}
      </div>
      {silent && !outcome && <p role="alert">{t.notHeard}</p>}
    </div>
  )
}

function Feedback({
  exercise,
  outcome,
  lang,
  decks,
  about,
}: {
  exercise: Exercise
  outcome: Outcome
  lang: string
  decks?: Deck[]
  about?: Deck
}) {
  const t = useTexts()
  const tp = t.practice
  const { code } = useCourse()
  const hear = useHear(lang)
  const voice = useVoiceSettings()
  const me = useMe().data
  const story = useStoryProgress(me?.id ?? '')
  const season = seasonOf(code)

  useEffect(() => {
    if (exercise.kind === 'match' || !voice.auto) return
    if (exercise.kind === 'listen' || exercise.kind === 'ear' || exercise.kind === 'slang') return
    hear(exercise.card)
  }, [exercise])

  if (exercise.kind === 'match') {
    return (
      <>
        <p><strong>{outcome.right ? tp.right : tp.wrong}</strong></p>
        {!outcome.right && (
          <ul className={styles.pairs}>
            {exercise.cards.map((card) => (
              <li key={card.id}>
                <strong lang={lang}>{card.front}</strong> — {card.translation}
              </li>
            ))}
          </ul>
        )}
      </>
    )
  }
  const card = exercise.card
  const cardDeck = decks?.find((d) => d.id === card.deck_id) ?? about
  const found = cardDeck?.official ? sceneOf(season, code, cardDeck.situation, card.front, lang, me?.settings.show_profanity) : undefined
  const scene = found && season && !isLocked(season, code, found.episode, story.progress, decks) ? found : undefined

  return (
    <>
      {outcome.heard && <p>{tp.heard(outcome.heard)}</p>}
      <p>
        <strong>{outcome.accents ? tp.accents : outcome.right ? tp.right : tp.wrong}</strong>
      </p>
      <p className={styles.answer}>
        <SpeakButton phrase={card.front} onClick={() => hear(card)} />
        <span lang={lang}>{card.front}</span>
      </p>
      {card.street_equivalent && (
        <p className={styles.feedbackStreet}>
          <span className={styles.streetBadge}>{t.onTheStreet}</span> <strong>{card.street_equivalent}</strong>
        </p>
      )}
      <p className={styles.translation}>
        {card.street_equivalent ? `${tp.literal}: ${card.translation}` : card.translation}
      </p>
      {(exercise.kind === 'form' || exercise.kind === 'inflect') && <p className={styles.culturalNote}>{exercise.why}</p>}
      {card.cultural_note && <p className={styles.culturalNote}>{card.cultural_note}</p>}
      <div className={styles.feedbackMeta}>
        <CardTags card={card} />
        {scene && (
          <Link to={`/historia/${scene.episode.id}?passo=${scene.step.id}`} className={styles.storyLink}>
            {t.story.seeInStory}
          </Link>
        )}
      </div>
    </>
  )
}
