import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { type Course, fetchDeckCards, fetchDecks } from '../api/decks'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Header } from '../components/Header'
import { Notice } from '../components/Notice'
import { useMe } from '../features/auth/useAuth'
import { type InteractionState, julianAndKat } from '../features/characters/interactions'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { useLead } from '../features/characters/useLead'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { useStoryProgress } from '../features/story/progress'
import { Question } from '../features/story/Question'
import { Stage } from '../features/story/Stage'
import { cardsNamed, cueOf, gradeOf, inLanguage, isSolved, positionOf } from '../features/story/story'
import type { Episode, Localized, Season } from '../features/story/types'
import { useSeason } from '../features/story/useSeason'
import { Vocabulary } from '../features/story/Vocabulary'
import { useAnswers } from '../features/study/useAnswers'
import { useSpeaker, useSpeaking, useVoiceSettings } from '../features/voice/useVoice'
import styles from './EpisodePage.module.css'

export function EpisodePage() {
  const { episode: id } = useParams()
  const { code, course, error, t } = useCourse()
  const user = useMe().data?.id
  const { season, kat, isPending } = useSeason(code)
  const episode = season?.episodes.find((e) => e.id === id)
  if (!season || !episode || error) return <Navigate to="/" replace />
  if (!course || !user || isPending) return <Notice>{t.loading}</Notice>
  return <Player key={episode.id} user={user} season={season} kat={kat} episode={episode} course={course} />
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
  /** The name Kat goes by. */
  kat: string
  episode: Episode
  course: Course
}

function Player({ user, season, kat, episode, course }: PlayerProps) {
  const t = useTexts()
  const client = useQueryClient()
  const { progress, update } = useStoryProgress(user)
  const { deck, cards } = useEpisodeCards(course.code, episode.situation)
  const [index, setIndex] = useState(() => positionOf(episode, progress[episode.id]?.step))
  const [picked, setPicked] = useState<number[]>([])
  const [translated, setTranslated] = useState(false)
  const voice = useVoiceSettings()
  const speaker = useSpeaker(course.target_language)
  const speaking = useSpeaking()
  const lead = useLead(course.target_language)
  const answers = useAnswers(() => {
    for (const key of ['decks', 'today', 'stats']) void client.invalidateQueries({ queryKey: ['account', key] })
  })

  const base = (text: Localized) => inLanguage(text, course.base_language)
  const total = episode.steps.length
  // Undefined at the end.
  const step = episode.steps[index]
  const waiting = step?.type === 'choice' && !isSolved(step, picked)

  const cue = cueOf(step, picked, index === 0, step && inLanguage(step.text, course.target_language))
  // At the end the words can be heard, and somebody says them.
  const heard = !step && speaking ? { id: 'heard', state: julianAndKat.speaking[lead] } : cue
  const after = cueOf(episode.steps[index + 1], [], false).state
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
    update(episode.id, next < total ? { step: episode.steps[next].id } : { step: undefined, finished: true })
  }

  function pick(option: number) {
    if (step?.type !== 'choice') return
    const practised = cardsNamed(cards, step.cards[course.code])
    const answered = progress[episode.id]?.answered ?? []
    // Only the first try counts, and only once, however often it is played.
    if (practised.length > 0 && picked.length === 0 && !answered.includes(step.id)) {
      for (const card of practised) answers.answer(card.id, gradeOf(step, option))
      update(episode.id, { answered: [...answered, step.id] })
    }
    if (step.options[option].right && voice.auto && practised[0]) void speaker.read(practised[0], voice.rate)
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

        <div ref={scene} tabIndex={-1} className={styles.scene}>
          <Stage
            cue={heard}
            next={next}
            speaker={step?.type === 'line' || step?.type === 'choice' ? step.speaker : undefined}
            short={step?.type === 'choice'}
          >
            {step?.type === 'line' || step?.type === 'choice' ? (
              <DialogueBubble
                speaker={step.speaker}
                name={step.speaker === 'kat' ? kat : undefined}
                text={inLanguage(step.text, course.target_language)}
                lang={course.target_language}
                // In a question it would give the answer away.
                translation={(step.type === 'line' ? translated : !waiting) ? base(step.text) : undefined}
              />
            ) : (
              <div className={styles.narration}>
                {step?.type === 'note' && <h2>{t.story.note}</h2>}
                {!step && <h2>{t.story.done}</h2>}
                <p>{step ? base(step.text) : t.story.nextSoon}</p>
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
            {step.type === 'line' && (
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
              {deck && (
                <Link to={`/estudar/${deck.id}`} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                  {t.story.practise}
                </Link>
              )}
              <div className={styles.next}>
                <Link to="/" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                  {t.backToDecks}
                </Link>
              </div>
            </div>
          </>
        )}
      </main>
    </>
  )
}
