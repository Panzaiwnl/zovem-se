import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Card, Deck } from '../api/decks'
import { completeLesson, type DeckCards, fetchDeckCards, fetchDecks } from '../api/decks'
import { fetchMistakes, saveRound } from '../api/study'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { CardTags } from '../components/CardTags'
import { Icon } from '../components/Icon'
import { useMe } from '../features/auth/useAuth'
import { type Pose, poseFor, poseOf } from '../features/characters/poses'
import { useLead } from '../features/characters/useLead'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { lessonOver } from '../features/path/stop'
import { buildPractice, check, compare, type Exercise, fits, joined, saidRight, separator } from '../features/practice/exercises'
import { drillsOf } from '../features/practice/drills'
import { forgetLesson, learn, learnedIn } from '../features/practice/learned'
import { buildPart, currentPart, lessonOrder, partsOf, sameMeaning } from '../features/practice/lesson'
import { playEffect } from '../features/practice/effects'
import { Answer, Foot, Paper, RoundContext, RoundTop, Scene, Stage } from '../features/practice/Scene'
import { useDragWords } from '../features/practice/useDragWords'
import { canRecognize, useRecognition } from '../features/practice/speech'
import { longestRun, roundXp } from '../features/progress/progress'
import { StoryFirst } from '../features/story/LessonGate'
import { useStoryProgress } from '../features/story/progress'
import { dialoguesOf, inLanguage, isLocked, progressKey, sceneOf, seasonOf, stepsFor, storyFirst } from '../features/story/story'
import { Vocabulary } from '../features/story/Vocabulary'
import { kanaOf, letterDecks, soundOf } from '../features/study/sound'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import { errorText } from '../i18n'
import styles from './PracticePage.module.css'

/** How a question went: right at the first try, or not. Accents alone still count. */
type Outcome = { right: boolean; accents?: boolean; heard?: string; gaveUp?: boolean }

/** Speech recognition wants a region for some languages. */
const recognitionTag = (lang: string) => ({ hr: 'hr-HR', it: 'it-IT', ja: 'ja-JP' })[lang] ?? lang

/** Questions missed in a lesson come back at its end, except speaking, which not every voice manages. */
const comesBack = (exercise: Exercise) => !['speak', 'match', 'meet'].includes(exercise.kind)

/** How whoever talks takes an answer. Who gave up gets a push, not a wrong answer. */
const reaction = (outcome: Outcome): Pose => (outcome.right ? 'acerto' : outcome.gaveUp ? 'incentivo' : 'erro')

/**
 * The exercises of a deck. For an official deck whose lesson is still ahead,
 * they are its lesson, after the episode, in parts of a few new phrases (see
 * lesson.ts). What was missed comes again at the end of the part, and after the
 * last part the cards join the daily review.
 * Once the lesson is done, practising runs a quick 8-question round, with an
 * option to redo the full lesson. Answers here never grade the cards, but each
 * finished round counts for the streak, the points and the quests of the day.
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
  const who = useLead(deck.data?.target_language)
  // The answer shows at once, so its drawings have to be there already.
  useEffect(() => {
    for (const pose of ['acerto', 'erro', 'incentivo'] as const) new Image().src = poseOf(who, pose)
  }, [who])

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

  const back = isSpecial ? '/treinar' : lesson ? '/' : `/baralhos/${id}`
  const [round, setRound] = useState(0)
  // The person said they know the phrases of this part.
  const [known, setKnown] = useState(false)
  const user = me?.id ?? ''
  const { exercises, part, at, total } = useMemo(() => {
    const none = { exercises: [] as Exercise[], part: [] as Card[], at: 0, total: 0 }
    if (!deck.data || waitingDecks) return none
    const drills = drillsOf(code)
    const canSpeak = canRecognize()
    if (!lesson) return { ...none, exercises: buildPractice(deck.data.cards, { size: 8, canSpeak, dialogues, drills }) }
    const told = season?.episodes.find((e) => about && e.situation === about.situation)
    const said = told
      ? stepsFor(told, code, showProfanity).flatMap((s) => (s.type === 'line' || s.type === 'choice' ? inLanguage(s.text, deck.data.target_language) : []))
      : []
    const parts = partsOf(lessonOrder(deck.data.cards, told?.vocabulary[code] ?? [], said), drills)
    const at = currentPart(parts, learnedIn(user, id))
    const part = parts[at] ?? []
    const exercises = buildPart({ part, earlier: parts.slice(0, at).flat(), deck: parts.flat(), known, canSpeak, dialogues, drills })
    return { exercises, part, at, total: parts.length }
    // A new round only when asked for one, or when mode settles.
  }, [deck.data, waitingDecks, lesson, round])
  const lastPart = at + 1 >= total
  // Questions missed in a lesson, asked again after the others.
  const [retries, setRetries] = useState<Exercise[]>([])
  const all = [...exercises, ...retries]
  const [index, setIndex] = useState(0)
  const [outcomes, setOutcomes] = useState<Outcome[]>([])

  const finish = useMutation({
    mutationFn: () => completeLesson(id),
    onSuccess: () => {
      forgetLesson(user, id)
      for (const key of ['decks', 'today', 'queue']) void client.invalidateQueries({ queryKey: ['account', key] })
    },
  })
  // Apart from the lesson, so that neither waits for the other.
  const record = useMutation({
    mutationFn: saveRound,
    onSuccess: () => client.invalidateQueries({ queryKey: ['account', 'stats'] }),
  })
  const { mutate: recordRound, isIdle: notRecorded, reset: resetRecord } = record
  const exercise = all[index]
  // Each question starts from its top, even after a long answer.
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [index, round])
  const outcome = outcomes[index]
  const done = deck.data !== undefined && !waitingDecks && exercises.length > 0 && index >= all.length
  const { mutate: complete, isIdle, reset: resetFinish } = finish
  useEffect(() => {
    setFullLesson(false)
    setKnown(false)
    setRetries([])
    setIndex(0)
    setOutcomes([])
    resetFinish()
    resetRecord()
  }, [id, resetFinish, resetRecord])
  useEffect(() => {
    if (!done || !lesson || !isIdle) return
    learn(user, id, part.map((card) => card.id))
    if (lastPart) complete()
  }, [done, lesson, isIdle, complete, lastPart, part, user, id])

  /** Whether a right answer now makes five, ten... in a row. Phrases only shown do not count. */
  function fiveInARow() {
    let run = 1
    for (let i = index - 1; i >= 0 && outcomes[i]?.right; i--) if (all[i].kind !== 'meet') run++
    return run % 5 === 0
  }

  function settle(result: Outcome) {
    if (outcome) return
    // Matching already sounds at each pair, unless settled by giving up.
    if (exercise.kind !== 'match' || result.gaveUp) playEffect(!result.right ? 'wrong' : fiveInARow() ? 'streak' : 'right')
    if (lesson && !result.right && comesBack(exercise)) setRetries((r) => [...r, exercise])
    setOutcomes((list) => {
      const next = [...list]
      next[index] = result
      return next
    })
  }

  /** A phrase only shown has nothing to settle. */
  function meetNext() {
    setOutcomes((list) => {
      const next = [...list]
      next[index] = { right: true }
      return next
    })
    advance()
  }

  function advance() {
    if (index + 1 >= all.length) playEffect('finished')
    setIndex(index + 1)
  }

  /** A new round or, in a lesson, the part where the person is now. */
  function again(knowsIt = false) {
    setKnown(knowsIt)
    setRound((r) => r + 1)
    setRetries([])
    setIndex(0)
    setOutcomes([])
    finish.reset()
    record.reset()
  }

  function startFullLesson() {
    forgetLesson(user, id)
    setFullLesson(true)
    again()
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
  const questions = exercises.filter((e) => e.kind !== 'meet').length
  const firstTry = exercises.filter((e, i) => e.kind !== 'meet' && outcomes[i]?.right).length
  const bestRun = longestRun(exercises.flatMap((e, i) => (e.kind === 'meet' ? [] : [outcomes[i]?.right === true])))
  useEffect(() => {
    if (done && notRecorded) recordRound({ id: crypto.randomUUID(), questions, right: firstTry, best_run: bestRun })
  }, [done, notRecorded, recordRound, questions, firstTry, bestRun])
  const cardTotal = deck.data?.cards.length ?? 0
  const unsaved = (finish.isError || record.isError) && (
    <div role="alert">
      <p>{errorText(t, finish.error ?? record.error)}</p>
      <Button
        onClick={() => {
          if (finish.isError) finish.mutate()
          if (record.isError) record.mutate(record.variables)
        }}
      >
        {t.retry}
      </Button>
    </div>
  )
  const finished = (
    <>
      {unsaved}
      {lesson && finish.isSuccess && !wasDone && <p>{t.practice.lessonAdded(cardTotal)}</p>}
      <div className={styles.actions}>
        {lesson ? (
          <Link to="/estudar" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
            {t.practice.goReview}
          </Link>
        ) : (
          <Button onClick={() => again()}>{t.practice.again}</Button>
        )}
        {lesson && <Button variant="quiet" onClick={() => again()}>{t.practice.redo}</Button>}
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

  const backLabel = isSpecial ? t.menu.practice : lesson ? t.backToDecks : (deck.data?.name ?? t.backToDecks)
  // The story comes before, with its own door.
  const playing = !loading && !(season && episode && course) && (exercise !== undefined || done)

  if (playing) {
    const shared = {
      who,
      from: lesson ? t.practice.lesson(deck.data!.name) : isStreet ? t.progress.street : t.practice.quickPractice,
      top: (
        <RoundTop back={back} backLabel={backLabel} part={lesson && total > 1 ? t.practice.part(at + 1, total) : undefined}>
          <progress max={all.length} value={index} aria-label={t.practice.title(deck.data?.name ?? '')} />
        </RoundTop>
      ),
    }
    if (!exercise) {
      return (
        <Stage>
          <RoundContext.Provider value={{ ...shared, title: '' }}>
            <Scene pose="comemoracao">
              <h1 className={styles.phrase}>
                {!lesson ? t.practice.done : lastPart ? t.practice.lessonDone : t.practice.partDone(at + 1, total)}
              </h1>
              {me?.settings.display_name && <p>{t.profile.wellDone(me.settings.display_name)}</p>}
              <p>{t.practice.score(firstTry, questions)}</p>
              {record.isSuccess && <p>{t.progress.earned(roundXp(questions, firstTry))}</p>}
            </Scene>
            <div className={styles.after}>
              {lesson && !lastPart ? (
                <>
                  {unsaved}
                  <div className={styles.actions}>
                    <Button onClick={() => again()} autoFocus>
                      {t.practice.nextPart}
                    </Button>
                    <Link to="/" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                      {t.practice.stopToday}
                    </Link>
                  </div>
                  <Vocabulary cards={part} lang={deck.data!.target_language} title={t.practice.learnedNow} />
                </>
              ) : (
                finished
              )}
            </div>
          </RoundContext.Provider>
        </Stage>
      )
    }
    const isMeet = exercise.kind === 'meet'
    // What was missed and came back gets a push.
    const pose = isMeet ? poseFor(about?.situation) : index >= exercises.length ? 'incentivo' : undefined
    return (
      <Stage labelledBy="kind">
        <RoundContext.Provider value={{ ...shared, title: t.practice.kinds[exercise.kind], pose }}>
          <Question
            key={`${round}-${index}`}
            exercise={exercise}
            cards={deck.data!.cards}
            lang={deck.data!.target_language}
            outcome={outcome}
            onSettle={settle}
          />
          {!outcome && (
            <div className={styles.foot}>
              {isMeet && (
                <Button onClick={meetNext} autoFocus>
                  {t.practice.next}
                </Button>
              )}
              {isMeet && index === 0 && (
                <button type="button" className={styles.quietLink} onClick={() => again(true)}>
                  {t.practice.known}
                </button>
              )}
              {!isMeet && exercise.kind !== 'speak' && (
                <button type="button" className={styles.quietLink} onClick={() => settle({ right: false, gaveUp: true })}>
                  {t.practice.dontKnow}
                </button>
              )}
              {canRedoFullLesson && (
                <button type="button" className={styles.quietLink} onClick={startFullLesson}>
                  {t.practice.redoLesson}
                </button>
              )}
            </div>
          )}
          {outcome && !isMeet && (
            <div className={styles.feedback} role="status" data-right={outcome.right}>
              <img src={poseOf(who, reaction(outcome))} alt="" className={styles.reaction} />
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
        </RoundContext.Provider>
      </Stage>
    )
  }

  const top = <RoundTop back={back} backLabel={backLabel} />
  if (!loading && season && episode && course) {
    return (
      <StoryFirst
        top={top}
        season={season}
        episode={episode}
        course={course}
        onSkip={() => story.update(progressKey(season, code, episode), { skipped: true })}
      />
    )
  }

  const problem = deck.error ?? (isStreet ? decks.error : null)
  // Letters have no phrases to practise: the lesson is getting to know them.
  if (deck.data && !loading && !problem && lesson) {
    const lessonName = t.practice.lesson(deck.data.name)
    const learning = finish.isIdle
    return (
      <Stage>
        <RoundContext.Provider value={{ who, title: '', from: finish.isSuccess ? lessonName : undefined, top }}>
          <Scene pose={finish.isSuccess ? 'comemoracao' : 'falar'} low={learning}>
            <h1 className={styles.phrase} data-long={(!finish.isSuccess && lessonName.length > 22) || undefined}>{finish.isSuccess ? t.practice.lessonDone : lessonName}</h1>
            {learning && <p>{t.practice.lettersHelp}</p>}
            {record.isSuccess && <p>{t.progress.earned(roundXp(0, 0))}</p>}
          </Scene>
          {learning ? (
            <>
              <Paper>
                <ul className={styles.letters}>
                  {deck.data.cards.map((card) => (
                    <Letter key={card.id} card={card} lang={deck.data.target_language} />
                  ))}
                </ul>
              </Paper>
              <Foot>
                <Button
                  onClick={() => {
                    finish.mutate(undefined, { onSuccess: () => playEffect('finished') })
                    recordRound({ id: crypto.randomUUID(), questions: 0, right: 0, best_run: 0 })
                  }}
                >
                  {t.practice.finishLesson}
                </Button>
              </Foot>
            </>
          ) : (
            <div className={styles.after}>{finished}</div>
          )}
        </RoundContext.Provider>
      </Stage>
    )
  }

  return (
    <Stage>
      <RoundContext.Provider value={{ who, title: '', top }}>
        <Scene pose={loading && !problem ? 'estudar' : 'incentivo'}>
          {problem ? (
            <p role="alert">{errorText(t, problem)}</p>
          ) : loading ? (
            <p role="status">{t.loading}</p>
          ) : (
            <p>{emptyMessage}</p>
          )}
        </Scene>
        <Paper />
        {(problem || !loading) && (
          <Foot>
            <Link to={back} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
              {backLabel}
            </Link>
          </Foot>
        )}
      </RoundContext.Provider>
    </Stage>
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
    case 'meet':
      return <Meet card={exercise.card} lang={lang} />
    case 'pick':
      return <Pick exercise={exercise} lang={lang} outcome={outcome} onSettle={onSettle} />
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
      return <Speak card={exercise.card} cards={cards} lang={lang} outcome={outcome} onSettle={onSettle} />
    case 'write':
      return <Write card={exercise.card} cards={cards} lang={lang} outcome={outcome} onSettle={onSettle} />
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
        <p className={styles.streetPrompt}>{card.translation}</p>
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

/** A letter, how it sounds and its example. The sound is of the example, never of the letter. */
function Letter({ card, lang }: { card: Card; lang: string }) {
  const hear = useHear(lang)
  const sound = soundOf(card)
  const kana = kanaOf(card.front)
  const parts = sound?.example.parts
  return (
    <li>
      <strong className={styles.letter} lang={lang} data-long={(!kana && card.front.length > 6) || undefined}>
        {kana ? (
          <>
            {kana.kana} <small>{kana.latin}</small>
          </>
        ) : (
          card.front
        )}
      </strong>
      <div className={styles.sound}>
        <p>{sound ? sound.explanation : card.translation}</p>
        {sound && (
          <div className={styles.example}>
            <SpeakButton phrase={sound.example.word} onClick={() => hear(card)} />
            <p>
              <b lang={lang}>
                {parts ? (
                  <>
                    {parts[0]}
                    <mark>{parts[1]}</mark>
                    {parts[2]}
                  </>
                ) : (
                  sound.example.word
                )}
              </b>
              {sound.example.meaning && <small>{sound.example.meaning}</small>}
            </p>
          </div>
        )}
      </div>
    </li>
  )
}

/** A new phrase: how it is written, how it sounds and what it means. */
function Meet({ card, lang }: { card: Card; lang: string }) {
  const t = useTexts()
  const hear = useHear(lang)
  const voice = useVoiceSettings()
  useEffect(() => {
    if (voice.auto) hear(card)
  }, [card.id])
  return (
    <>
      <Scene pose="falar">
        <SpeakButton phrase={card.front} onClick={() => hear(card)} />
        <p className={styles.phrase} lang={lang} data-long={card.front.length > 22 || undefined}>
          {card.front}
        </p>
        {card.pronunciation && <p className={styles.literalPrompt}>{card.pronunciation}</p>}
      </Scene>
      <Answer>
        <p className={styles.meaning}>{card.translation}</p>
        {card.street_equivalent && (
          <p className={styles.feedbackStreet}>
            <span className={styles.streetBadge}>{t.onTheStreet}</span> <strong>{card.street_equivalent}</strong>
          </p>
        )}
        {card.cultural_note && <p className={styles.culturalNote}>{card.cultural_note}</p>}
      </Answer>
    </>
  )
}

/** Chooses the phrase from its meaning. */
function Pick({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'pick' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  return (
    <>
      <Scene pose="duvida">
        <p className={styles.streetPrompt}>{t.pickPrompt(exercise.card.translation)}</p>
      </Scene>
      <Answer>
        <ChoiceOptions options={exercise.options} answer={exercise.answer} lang={lang} outcome={outcome} onSettle={onSettle} />
      </Answer>
    </>
  )
}

/** Writes the phrase from its translation. Japanese may be written as it sounds. */
function Write({ card, cards, lang, outcome, onSettle }: { card: Card; cards: Card[]; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const [text, setText] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const results = sameMeaning(card, cards).map((c) => check(text, c))
    const right = results.includes('right')
    onSettle({ right: right || results.includes('accents'), accents: !right && results.includes('accents') })
  }

  return (
    <form className={styles.write} onSubmit={submit}>
      <Scene pose="duvida" low>
        <StreetPrompt card={card} />
      </Scene>
      <Answer>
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
      </Answer>
    </form>
  )
}

/** A word on its way to a gap, under the finger or the mouse. */
/**
 * Drags words from the bank into the gaps of the phrase. A tap (or Enter) puts
 * the word in the first empty gap, and a tap on a filled gap empties it.
 */
function Drag({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'drag' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const { card, words, slots, bank } = exercise
  // For each gap, the position in the bank of the word put there.
  const [placed, setPlaced] = useState<(number | undefined)[]>(() => slots.map(() => undefined))
  const full = placed.every((p) => p !== undefined)
  const locked = outcome !== undefined

  function put(word: number, gap = placed.findIndex((p) => p === undefined)) {
    if (gap < 0 || locked) return
    setPlaced(placed.map((p, i) => (i === gap ? word : p === word ? undefined : p)))
  }

  const { dragging, handlers } = useDragWords(put, locked)

  const space = separator(words)
  return (
    <div className={styles.drag}>
      <Scene pose="duvida" low>
        <StreetPrompt card={card} />
      </Scene>
      <Answer>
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
              data-dragging={dragging?.word === i || undefined}
              disabled={placed.includes(i) || locked}
              {...handlers(i)}
            >
              {word}
            </button>
          ))}
        </p>
        {dragging && (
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
      </Answer>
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
      <Scene pose="duvida" low>
        <StreetPrompt card={exercise.card} />
      </Scene>
      <Answer>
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
      </Answer>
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
      <Scene pose="ouvindo" low>
        <HearAgain card={card} speaker={speaker} rate={voice.rate} />
        {isSilent && (
          <p className={styles.sentence} lang={lang}>
            {card.pronunciation || card.front}
          </p>
        )}
      </Scene>
      <Answer>
        <div className={styles.listen}>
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
      </Answer>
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
      <Scene pose="duvida" low>
        <StreetPrompt card={card} />
      </Scene>
      <Answer>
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
      </Answer>
    </div>
  )
}

function Gap({ exercise, lang, outcome, onSettle }: { exercise: Extract<Exercise, { kind: 'gap' | 'form' }>; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const [picked, setPicked] = useState<string>()
  return (
    <>
      <Scene pose="duvida" low>
        <StreetPrompt card={exercise.card} />
      </Scene>
      <Answer>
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
      </Answer>
    </>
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
    <>
      <Scene pose="falar">
        <p className={styles.literalPrompt}>{tp.saidToYou}</p>
        {spokenPrompt && <SpeakButton phrase={spokenPrompt.front} onClick={() => hear(spokenPrompt)} />}
        <p className={styles.phrase} lang={lang} data-long={exercise.line.length > 22 || undefined}>
          {exercise.line}
        </p>
        <p className={styles.literalPrompt}>{exercise.lineTranslation}</p>
      </Scene>
      <Answer>
        <p className={styles.prompt}>{tp.howToReply}</p>
        <ChoiceOptions options={exercise.options} answer={exercise.answer} lang={lang} outcome={outcome} onSettle={onSettle} />
      </Answer>
    </>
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
    <>
      <Scene pose="duvida">
        <p className={styles.stamps}>
          <span className={exercise.register === 'rua' ? styles.stampStreet : styles.stampFormal}>
            {exercise.register === 'rua' ? tp.toneStreet : tp.toneFormal}
          </span>
        </p>
        <p className={styles.streetPrompt}>{tp.tonePrompt(exercise.meaning)}</p>
      </Scene>
      <Answer>
        <ChoiceOptions options={exercise.options} answer={exercise.answer} lang={lang} outcome={outcome} onSettle={onSettle} />
      </Answer>
    </>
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
    <>
      <Scene pose="falar">
        {exercise.card.region !== 'padrao' && (
          <p className={styles.stamps}>
            <span className={styles.stampRegion}>{t.regions[exercise.card.region] ?? exercise.card.region}</span>
          </p>
        )}
        <SpeakButton phrase={exercise.card.front} onClick={() => hear(exercise.card)} />
        <p className={styles.phrase} lang={lang} data-long={exercise.card.front.length > 22 || undefined}>
          {exercise.card.front}
        </p>
      </Scene>
      <Answer>
        <p className={styles.prompt}>{tp.slangPrompt}</p>
        <ChoiceOptions options={exercise.options} answer={exercise.answer} outcome={outcome} onSettle={onSettle} />
      </Answer>
    </>
  )
}

/** Plays a phrase not shown, as it is said or slower. */
function HearAgain({ card, speaker, rate }: { card: Card; speaker: ReturnType<typeof useSpeaker>; rate: number }) {
  const t = useTexts().practice
  return (
    <div className={styles.earControls}>
      <button type="button" className={styles.bigRound} onClick={() => void speaker.read(card, rate)}>
        <Icon name="sound" size={3.25} />
        <span>{t.hearNormal}</span>
      </button>
      <button type="button" className={styles.quietLink} onClick={() => void speaker.read(card, Math.min(rate, 0.75))}>
        {t.hearSlow}
      </button>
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
  const isSilent = speaker.last?.card.id === exercise.card.id && speaker.last?.outcome.by === 'nobody'

  useEffect(() => {
    void speaker.read(exercise.card, voice.rate)
  }, [exercise.card.id])

  return (
    <>
      <Scene pose="ouvindo">
        <HearAgain card={exercise.card} speaker={speaker} rate={voice.rate} />
        {isSilent && (
          <p className={styles.sentence} lang={lang}>
            {exercise.card.pronunciation || exercise.card.front}
          </p>
        )}
      </Scene>
      <Answer>
        <p className={styles.prompt}>{tp.earPrompt}</p>
        <ChoiceOptions options={exercise.options} answer={exercise.answer} outcome={outcome} onSettle={onSettle} />
      </Answer>
    </>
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
  const t = useTexts().practice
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
    <>
      <Scene pose="duvida" low>
        <p className={styles.streetPrompt}>{t.matchHelp}</p>
      </Scene>
      <Answer>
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
      </Answer>
    </>
  )
}

function Speak({ card, cards, lang, outcome, onSettle }: { card: Card; cards: Card[]; lang: string; outcome?: Outcome; onSettle: QuestionProps['onSettle'] }) {
  const t = useTexts().practice
  const { listen, finish, stop, listening } = useRecognition(recognitionTag(lang))
  const [silent, setSilent] = useState(false)

  async function speak() {
    setSilent(false)
    const heard = await listen()
    if (heard.length === 0) return setSilent(true)
    const isRight = (h: string) => sameMeaning(card, cards).some((c) => saidRight(h, c.front))
    const best = heard.find(isRight) ?? heard[0]
    onSettle({ right: isRight(best), heard: best })
  }

  return (
    <>
      <Scene pose="ouvindo" low>
        <p className={styles.streetPrompt}>{t.say(card.street_equivalent || card.translation)}</p>
      </Scene>
      <Answer>
        <div className={styles.speak}>
          <button
            type="button"
            className={styles.mic}
            data-listening={listening || undefined}
            onClick={() => (listening ? finish() : void speak())}
            disabled={outcome !== undefined}
            aria-live="polite"
          >
            <Icon name="speak" size={5} />
            <span>{listening ? t.listening : t.speakNow}</span>
          </button>
          {silent && !outcome && <p role="alert">{t.notHeard}</p>}
          {!outcome && (
            <button
              type="button"
              className={styles.quietLink}
              onClick={() => {
                stop()
                setSilent(false)
                onSettle({ right: false, gaveUp: true })
              }}
            >
              {t.skip}
            </button>
          )}
        </div>
      </Answer>
    </>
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
