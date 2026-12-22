import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { type Course, fetchDeckCards, fetchDecks } from '../api/decks'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Notice } from '../components/Notice'
import { useMe } from '../features/auth/useAuth'
import { characters } from '../features/characters/characters'
import { castOf } from '../features/characters/interactions'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { BuildLine } from '../features/story/BuildLine'
import { useHints, withBuilds } from '../features/story/hints'
import { useStoryProgress } from '../features/story/progress'
import { Question } from '../features/story/Question'
import { StoryScene } from '../features/story/StoryScene'
import { Foot, Paper, RoundTop } from '../features/practice/Scene'
import {
  cardsNamed,
  castPoses,
  episodeToWatch,
  inLanguage,
  isLocked,
  isSolved,
  nextEpisode,
  posesOf,
  positionOf,
  progressKey,
  seasonOf,
  stepsFor,
  whoSays,
} from '../features/story/story'
import type { Episode, Localized, Season } from '../features/story/types'
import { Vocabulary } from '../features/story/Vocabulary'
import { recordingOf } from '../features/story/voices'
import { SpeakButton } from '../features/voice/SpeakButton'
import { useRecording, useSpeaker, useVoiceSettings } from '../features/voice/useVoice'
import styles from './EpisodePage.module.css'

const translationKey = 'zovemse.story.translation'
const touchedKey = 'zovemse.story.hints'

export function EpisodePage() {
  const { episode: id } = useParams()
  const { code, course, error, t } = useCourse()
  const user = useMe().data?.id
  const season = seasonOf(code)
  const hints = useHints(code)
  const episode = season?.episodes.find((e) => e.id === id)
  if (!season || !episode || (!course && error)) return <Navigate to="/" replace />
  if (!course || !user) return <Notice>{t.loading}</Notice>
  // A line to put together may be where the person stopped, so they come first.
  if (hints.isPending) return <Notice>{t.loading}</Notice>
  return <Gate key={episode.id} user={user} season={season} episode={episode} course={course} />
}

/** Episodes follow the path: a locked one points to the episode to watch first. */
function Gate(props: PlayerProps) {
  const { season, episode, course } = props
  const t = useTexts()
  const { progress } = useStoryProgress(props.user)
  const decks = useQuery({ queryKey: ['account', 'decks', course.code], queryFn: () => fetchDecks(course.code) })
  if (!isLocked(season, course.code, episode, progress, decks.data)) return <Player {...props} />
  // Where the person is on the path may still open it.
  if (decks.isPending) return <Notice>{t.loading}</Notice>
  const before = season.episodes[season.episodes.indexOf(episode) - 1]
  const next = episodeToWatch(season, course.code, progress, decks.data)
  return (
    <main className={styles.page} data-city={season.city}>
      <section className={styles.frame}>
        <StoryScene
          top={<RoundTop back="/" backLabel={t.story.leave} />}
          heading={
            <>
              <h1>
                {t.story.episode(episode.number)}: {inLanguage(episode.title, course.base_language)}
              </h1>
              <p>{t.progress.lockedShort}</p>
            </>
          }
          cast={castPoses(castOf(course), 'incentivo', 'ouvindo')}
          low
        />
        <Paper>
          <p className={styles.locked}>{t.progress.locked(before.number)}</p>
        </Paper>
        {next && (
          <Foot>
            <Link to={`/historia/${next.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
              {t.story.episode(next.number)}: {inLanguage(next.title, course.base_language)}
            </Link>
          </Foot>
        )}
      </section>
    </main>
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
  const { progress, update } = useStoryProgress(user)
  const { deck, cards } = useEpisodeCards(course.code, episode.situation)
  const profanity = useMe().data?.settings.show_profanity
  const { hints } = useHints(course.code)
  const steps = withBuilds(stepsFor(episode, course.code, profanity), episode.id, hints)
  // Each course goes through the same episode at its own pace.
  const key = progressKey(season, course.code, episode)
  // A card can open the story where it is said.
  const [query] = useSearchParams()
  const [index, setIndex] = useState(() => positionOf(steps, query.get('passo') ?? progress[key]?.step))
  const [picked, setPicked] = useState<number[]>([])
  // Open until the person hides it, and then hidden in every episode.
  const [translated, setTranslated] = useState(() => localStorage.getItem(translationKey) !== 'off')
  const [touched, setTouched] = useState(() => localStorage.getItem(touchedKey) === 'yes')
  const voice = useVoiceSettings()
  const speaker = useSpeaker(course.target_language)
  const cast = castOf(course)
  const following = nextEpisode(season, episode)

  const base = (text: Localized) => inLanguage(text, course.base_language)
  const target = (text: Localized) => inLanguage(text, course.target_language)
  const total = steps.length
  // Undefined at the end.
  const step = steps[index]
  const waiting = (step?.type === 'choice' || step?.type === 'build') && !isSolved(step, picked)
  // Asked about what was said, its meaning would be the answer.
  const secret = step?.type === 'choice' && waiting && step.answerIn === 'base'
  // A line said in the language of whoever studies, or a question that shows it in it.
  const inBase =
    (step?.type === 'line' && step.spoken === course.base_language) || (step?.type === 'choice' && step.textIn === 'base')
  const narrator = step?.type === 'narration' ? step.narrator?.[course.code] : undefined
  // What is said, recorded by whoever says it. A question that hides it stays silent.
  const said = step?.type === 'line' || step?.type === 'choice' || (step?.type === 'build' && !waiting)
  const recording = said && !inBase ? recordingOf(step.speaker, target(step.text)) : undefined
  const playLine = useRecording(recording, step?.id)
  // Without a recording, a line with the words of a card is heard as the card. Never in a question, where it may be the answer.
  const heardCard = step?.type === 'line' || (step?.type === 'build' && !waiting) ? cardsNamed(cards, [target(step.text)])[0] : undefined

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

  function showTranslation(show: boolean) {
    setTranslated(show)
    if (show) localStorage.removeItem(translationKey)
    else localStorage.setItem(translationKey, 'off')
  }

  function touch() {
    setTouched(true)
    localStorage.setItem(touchedKey, 'yes')
  }

  function pick(option: number) {
    if (step?.type !== 'choice') return
    // The story is a lesson: answers here do not grade the cards, the daily review does.
    const practised = cardsNamed(cards, step.cards[course.code])
    if (step.options[option].right && voice.auto && practised[0]) void speaker.read(practised[0], voice.rate, whoSays(cast, step, practised[0].front, course.target_language))
    setPicked([...picked, option])
  }

  const spoken = step && 'speaker' in step
  const picture = step ? (step.type === 'narration' ? (step.picture ?? episode.picture) : undefined) : episode.ending
  return (
    <main className={styles.page} data-city={season.city}>
      <section className={styles.frame}>
        <div ref={scene} tabIndex={-1} className={styles.scene} data-fills={step?.type === 'line' || undefined}>
          <StoryScene
            top={
              <RoundTop back="/" backLabel={t.story.leave}>
                <progress value={index} max={total} aria-label={t.story.progress} />
              </RoundTop>
            }
            heading={
              <>
                <h1>
                  {t.story.episode(episode.number)}: {base(episode.title)}
                </h1>
                <p>
                  <span>{base(season.title)}</span>
                  {episode.place && (
                    <>
                      {' · '}
                      <span>{episode.place}</span>
                    </>
                  )}
                </p>
              </>
            }
            cast={posesOf(cast, step, picked, episode.situation)}
            speaker={spoken ? step.speaker : undefined}
            low={step?.type !== 'line'}
            picture={picture}
          >
            {step?.type === 'build' && waiting ? (
              // What to say, until it is said.
              <DialogueBubble speaker={step.speaker} text={step.meaning} lang={course.base_language} />
            ) : step?.type === 'line' || step?.type === 'choice' || step?.type === 'build' ? (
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
                  hints={hints}
                  hinted="translation"
                  onHint={touch}
                />
              ) : (
                <DialogueBubble
                  speaker={step.speaker}
                  text={target(step.text)}
                  lang={course.target_language}
                  translation={translated && !secret ? base(step.text) : undefined}
                  hints={secret ? undefined : hints}
                  toggle={
                    step.type === 'line' && (
                      <button
                        type="button"
                        className={styles.toggle}
                        aria-label={translated ? t.story.hideTranslation : t.story.showTranslation}
                        onClick={() => showTranslation(!translated)}
                      >
                        {translated ? t.story.hide : t.story.showTranslation}
                      </button>
                    )
                  }
                  onHint={touch}
                />
              )
            ) : undefined}
          </StoryScene>
        </div>

        <div className={styles.paper}>
          {!spoken && (
            <div className={styles.narration}>
              {narrator && <p className={styles.narrator}>{characters[narrator].name}</p>}
              {step?.type === 'note' && <h2>{t.story.note}</h2>}
              {!step && <h2>{t.story.done}</h2>}
              <p>{step ? base(step.text) : following ? t.story.nextReady : t.story.nextSoon}</p>
            </div>
          )}
          {step?.type === 'build' && (
            <BuildLine
              key={step.id}
              build={step}
              lang={course.target_language}
              language={course.name}
              solved={!waiting}
              missed={picked.length > 0}
              onTry={(right) => setPicked([...picked, right ? 1 : 0])}
            />
          )}
          {step?.type === 'line' && hints && !touched && <p className={styles.review}>{t.story.hintHelp}</p>}

          {step?.type === 'choice' && (
            <Question choice={step} base={course.base_language} target={course.target_language} picked={picked} onPick={pick} />
          )}


          {!step && (
            <>
              <Vocabulary cards={cardsNamed(cards, episode.vocabulary[course.code])} lang={course.target_language} />
              <p className={styles.review}>{t.story.notReviewed}</p>
            </>
          )}
        </div>

        {step ? (
          <div className={styles.foot}>
            {index > 0 && (
              <Button variant="quiet" onClick={() => goTo(index - 1)}>
                {t.story.back}
              </Button>
            )}
            {recording && step.type !== 'narration' && <SpeakButton phrase={target(step.text)} onClick={() => void playLine()} />}
            {!recording && heardCard && (
              <SpeakButton phrase={heardCard.front} onClick={() => void speaker.read(heardCard, voice.rate, 'speaker' in step ? step.speaker : undefined)} />
            )}
            {!waiting && (
              <div className={styles.next}>
                {/* Who put a reply together already said it. */}
                <Button onClick={() => goTo(index + (step.type === 'build' && step.reply ? 2 : 1))}>{t.story.next}</Button>
              </div>
            )}
          </div>
        ) : (
          <div className={styles.ending}>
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
              {/* The story shows the words, the exercises fix them, and then the cards keep them. */}
              {deck && (
                <Link to={`/treinar/${deck.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                  {t.story.practise}
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
