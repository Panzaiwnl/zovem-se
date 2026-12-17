import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { type Course, fetchDeckCards, fetchDecks } from '../api/decks'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Header } from '../components/Header'
import { Notice } from '../components/Notice'
import { useMe } from '../features/auth/useAuth'
import { characters } from '../features/characters/characters'
import { castOf, type InteractionState, speakingOf } from '../features/characters/interactions'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { useLead } from '../features/characters/useLead'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { useStoryProgress } from '../features/story/progress'
import { Question } from '../features/story/Question'
import { Stage } from '../features/story/Stage'
import {
  cardsNamed,
  cueOf,
  episodeToWatch,
  gradeOf,
  inLanguage,
  isLocked,
  isSolved,
  nextEpisode,
  positionOf,
  progressKey,
  seasonOf,
  stepsFor,
  whoSays,
} from '../features/story/story'
import type { Episode, Localized, Season } from '../features/story/types'
import { Vocabulary } from '../features/story/Vocabulary'
import { useAnswers } from '../features/study/useAnswers'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useSpeaker, useSpeaking, useVoiceSettings } from '../features/voice/useVoice'
import styles from './EpisodePage.module.css'

export function EpisodePage() {
  const { episode: id } = useParams()
  const { code, course, error, t } = useCourse()
  const user = useMe().data?.id
  const season = seasonOf(code)
  const episode = season?.episodes.find((e) => e.id === id)
  if (!season || !episode || error) return <Navigate to="/" replace />
  if (!course || !user) return <Notice>{t.loading}</Notice>
  return <Gate key={episode.id} user={user} season={season} episode={episode} course={course} />
}

/** Episodes go in order: a locked one points to the episode to watch first. */
function Gate(props: PlayerProps) {
  const { season, episode, course } = props
  const t = useTexts()
  const { progress } = useStoryProgress(props.user)
  if (!isLocked(season, course.code, episode, progress)) return <Player {...props} />
  const before = season.episodes[season.episodes.indexOf(episode) - 1]
  const next = episodeToWatch(season, course.code, progress)
  return (
    <>
      <Header>
        <Link to="/" className={styles.leave}>
          {t.story.leave}
        </Link>
      </Header>
      <main className={styles.locked}>
        <h1>{t.story.episode(episode.number)}</h1>
        <p>{t.progress.locked(before.number)}</p>
        {next && (
          <Link to={`/historia/${next.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
            {t.story.episode(next.number)}: {inLanguage(next.title, course.base_language)}
          </Link>
        )}
      </main>
    </>
  )
}

/** The official cards of the episode. Without them the story still goes on. */
function useEpisodeCards(course: string, situation: string) {
  const decks = useQuery({ queryKey: ['account', 'decks', course], queryFn: () => fetchDecks(course) })
  const deck = decks.data?.find((d) => d.official && d.situation === situation)
  const { data } = useQuery({
    queryKey: ['account', 'cards', deck?.id],
    queryFn: () => fetchDeckCards(deck?.id ?? ''),
    enabled: deck !== undefined,
  })
  return { deck, cards: data?.cards ?? [] }
}

interface PlayerProps {
  user: string
  season: Season
  episode: Episode
  course: Course
}

function Player({ user, season, episode, course }: PlayerProps) {
  const t = useTexts()
  const client = useQueryClient()
  const { progress, update } = useStoryProgress(user)
  const { deck, cards } = useEpisodeCards(course.code, episode.situation)
  const profanity = useMe().data?.settings.show_profanity
  const steps = stepsFor(episode, course.code, profanity)
  // Each course goes through the same episode at its own pace.
  const key = progressKey(season, course.code, episode)
  // A card can open the story where it is said.
  const [query] = useSearchParams()
  const [index, setIndex] = useState(() => positionOf(steps, query.get('passo') ?? progress[key]?.step))
  const [picked, setPicked] = useState<number[]>([])
  const [translated, setTranslated] = useState(false)
  const voice = useVoiceSettings()
  const speaker = useSpeaker(course.target_language)
  const speaking = useSpeaking()
  const lead = useLead(course.target_language)
  const cast = castOf(course)
  const following = nextEpisode(season, episode)
  const answers = useAnswers(() => {
    for (const key of ['decks', 'today', 'stats']) void client.invalidateQueries({ queryKey: ['account', key] })
  })

  const base = (text: Localized) => inLanguage(text, course.base_language)
  const target = (text: Localized) => inLanguage(text, course.target_language)
  const total = steps.length
  // Undefined at the end.
  const step = steps[index]
  const waiting = step?.type === 'choice' && !isSolved(step, picked)
  // A line said in the language of whoever studies, or a question that shows it in it.
  const inBase =
    (step?.type === 'line' && step.spoken === course.base_language) || (step?.type === 'choice' && step.textIn === 'base')
  const narrator = step?.type === 'narration' ? step.narrator?.[course.code] : undefined
  // The words of the line, to hear them. Never in a question, where they are the answer.
  const heardCard = step?.type === 'line' ? cardsNamed(cards, [target(step.text)])[0] : undefined

  const cue = cueOf(cast, step, picked, index === 0, step && target(step.text))
  // At the end the words can be heard, and somebody says them.
  const heard = !step && speaking ? { id: 'heard', state: speakingOf(cast, lead) } : cue
  const after = cueOf(cast, steps[index + 1], [], false).state
  const next: InteractionState[] = waiting ? ['high_five', 'encouragement'] : step ? [after] : []

  // Focus moves to each new step, so screen readers read it. Not on arrival.
  const scene = useRef<HTMLDivElement>(null)
  const shown = useRef(index)
  useEffect(() => {
    if (shown.current === index) return
    shown.current = index
    scene.current?.focus({ preventScroll: true })
    scene.current?.scrollIntoView?.({ block: 'nearest' })
  }, [index])

  function goTo(next: number) {
    setIndex(next)
    setPicked([])
    update(key, next < total ? { step: steps[next].id } : { step: undefined, finished: true })
  }

  function pick(option: number) {
    if (step?.type !== 'choice') return
    const practised = cardsNamed(cards, step.cards[course.code])
    const answered = progress[key]?.answered ?? []
    // Only the first try counts, and only once, however often it is played.
    if (practised.length > 0 && picked.length === 0 && !answered.includes(step.id)) {
      for (const card of practised) answers.answer(card.id, gradeOf(step, option))
      update(key, { answered: [...answered, step.id] })
    }
    if (step.options[option].right && voice.auto && practised[0]) void speaker.read(practised[0], voice.rate, whoSays(cast, step, practised[0].front, course.target_language))
    setPicked([...picked, option])
  }

  return (
    <>
      <Header>
        <Link to="/" className={styles.leave}>
          {t.story.leave}
        </Link>
      </Header>
      <main className={styles.main}>
        <div className={styles.heading}>
          <p>{base(season.title)}</p>
          <h1>
            {t.story.episode(episode.number)}: {base(episode.title)}
          </h1>
          {episode.place && <p className={styles.place}>{episode.place}</p>}
          <progress value={index} max={total} aria-label={t.story.progress} />
        </div>

        {answers.status === 'failed' && (
          <div role="alert" className={styles.unsaved}>
            <p>{t.unsaved}</p>
            <Button variant="quiet" onClick={() => answers.retry()}>
              {t.retry}
            </Button>
          </div>
        )}

        <div ref={scene} tabIndex={-1} className={styles.scene} data-city={season.city}>
          <Stage
            cast={cast}
            cue={heard}
            next={next}
            speaker={step?.type === 'line' || step?.type === 'choice' ? step.speaker : undefined}
            short={step?.type === 'choice'}
            picture={step ? (step.type === 'narration' ? (step.picture ?? episode.picture) : undefined) : episode.ending}
          >
            {step?.type === 'line' || step?.type === 'choice' ? (
              inBase ? (
                // Said in the language of whoever studies: the other text is only its equivalent.
                <DialogueBubble
                  speaker={step.speaker}
                  text={base(step.text)}
                  lang={course.base_language}
                  // In a question it would give the answer away.
                  translation={step.type === 'line' || !waiting ? target(step.text) : undefined}
                  translationLabel={t.story.inTarget(course.name)}
                  translationLang={course.target_language}
                />
              ) : (
                <DialogueBubble
                  speaker={step.speaker}
                  text={target(step.text)}
                  lang={course.target_language}
                  // In a question it would give the answer away.
                  translation={(step.type === 'line' ? translated : !waiting) ? base(step.text) : undefined}
                />
              )
            ) : (
              <div className={styles.narration}>
                {narrator && <p className={styles.narrator}>{characters[narrator].name}</p>}
                {step?.type === 'note' && <h2>{t.story.note}</h2>}
                {!step && <h2>{t.story.done}</h2>}
                <p>{step ? base(step.text) : following ? t.story.nextReady : t.story.nextSoon}</p>
              </div>
            )}
          </Stage>
        </div>

        {step?.type === 'choice' && (
          <Question choice={step} base={course.base_language} target={course.target_language} picked={picked} onPick={pick} />
        )}

        {step ? (
          <div className={styles.controls}>
            {index > 0 && (
              <Button variant="quiet" onClick={() => goTo(index - 1)}>
                {t.story.back}
              </Button>
            )}
            {heardCard && (
              <SpeakButton phrase={heardCard.front} onClick={() => void speaker.read(heardCard, voice.rate, step.type === 'line' ? step.speaker : undefined)} />
            )}
            {step.type === 'line' && !inBase && (
              <Button variant="quiet" aria-pressed={translated} onClick={() => setTranslated(!translated)}>
                {t.translation}
              </Button>
            )}
            {!waiting && (
              <div className={styles.next}>
                <Button onClick={() => goTo(index + 1)}>{t.story.next}</Button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Vocabulary cards={cardsNamed(cards, episode.vocabulary[course.code])} lang={course.target_language} />
            <p className={styles.review}>{t.story.notReviewed}</p>
            <div className={styles.controls}>
              <Button variant="quiet" onClick={() => goTo(0)}>
                {t.story.replay}
              </Button>
              {following && (
                <Link to={`/historia/${following.id}`} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                  {t.story.nextEpisode}
                </Link>
              )}
              <div className={styles.next}>
                <Link to="/" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                  {t.backToDecks}
                </Link>
                {/* The story shows the words, and the cards keep them. */}
                {deck && (
                  <Link to={`/estudar/${deck.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                    {t.story.practise}
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </>
  )
}
