import { Link } from 'react-router-dom'
import type { Deck } from '../../api/decks'
import buttonStyles from '../../components/Button.module.css'
import { CityPattern } from '../../components/CityPattern'
import { useMe } from '../auth/useAuth'
import { Solo } from '../characters/Character'
import type { CharacterId } from '../characters/characters'
import { useCourse } from '../courses/CourseProvider'
import { useStoryProgress } from '../story/progress'
import { episodeToWatch, inLanguage, isLocked, progressKey, seasonOf } from '../story/story'
import { currentStop, lessonOver } from './next'
import styles from './Path.module.css'
import { StopIcon } from './StopIcon'

/**
 * The decks as stops along a street of the city, each with its episode of the
 * story. Who speaks the language waits at the first one with something new.
 */
export function Path({ decks, lead }: { decks: Deck[]; lead: CharacterId }) {
  const { code, course, t } = useCourse()
  const { progress } = useStoryProgress(useMe().data?.id ?? '')
  const season = seasonOf(code)
  const here = currentStop(decks)
  // Episodes go in order: the one to watch now stands out, and only the one after it shows a lock.
  const toWatch = season && episodeToWatch(season, code, progress)

  return (
    <ol className={styles.path}>
      {decks.map((deck, i) => {
        const isHere = i === here
        // Before its lesson a deck has nothing to review yet: its cards wait for the exercises.
        const over = lessonOver(deck)
        const fresh = over ? deck.card_count - deck.seen_count : 0
        // The deck itself opens on the review once the lesson is over, on the lesson before.
        const open = over ? `/estudar/${deck.id}` : `/treinar/${deck.id}`
        const episode = season?.episodes.find((e) => e.situation === deck.situation)
        const { step, finished } = (season && episode && progress[progressKey(season, code, episode)]) || {}
        const enter = step ? t.story.resume : finished ? t.story.replay : t.story.start
        // An episode opens once the one before it is over.
        const before = season && episode && season.episodes[season.episodes.indexOf(episode) - 1]
        const locked = Boolean(season && episode && isLocked(season, code, episode, progress))
        return (
          <li
            key={deck.id}
            className={`${styles.stop} ${isHere ? styles.here : ''}`}
            data-walked={here === -1 || i < here || undefined}
            aria-current={isHere ? 'step' : undefined}
          >
            <CityPattern className={styles.street} />
            <span
              className={styles.medal}
              style={{ '--seen': `${(100 * deck.seen_count) / Math.max(1, deck.card_count)}%` } as React.CSSProperties}
            >
              <span>{isHere ? <Solo id={lead} className={styles.face} /> : <StopIcon situation={deck.situation} />}</span>
              {over && (
                <svg viewBox="0 0 24 24" className={styles.check} aria-hidden="true">
                  <path d="m6 12.500 4 4 8-9" />
                </svg>
              )}
            </span>
            <div className={styles.about}>
              <Link to={open} className={styles.deck}>
                <span className={styles.name}>{deck.name}</span>
                <span className={styles.count}>
                  {!over && t.cardCount(deck.card_count)}
                  {deck.due_count > 0 && <strong>{t.toReview(deck.due_count)}</strong>}
                  {deck.due_count > 0 && fresh > 0 && ', '}
                  {fresh > 0 && t.newCards(fresh)}
                  {over && deck.due_count === 0 && fresh === 0 && t.home.upToDate}
                </span>
              </Link>
              <div className={styles.more}>
                {!isHere && deck.due_count > 0 && (
                  <Link to={`/estudar/${deck.id}`} className={styles.review} aria-label={`${t.home.review}: ${deck.name}`}>
                    {t.home.review}
                  </Link>
                )}
                {isHere && (
                  <Link to={`/treinar/${deck.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                    {t.practice.lessonStart}
                  </Link>
                )}
                {over && (
                  <Link to={`/treinar/${deck.id}`} className={styles.browse}>
                    {t.practice.redo}
                  </Link>
                )}
                <Link to={`/baralhos/${deck.id}`} className={styles.browse} aria-label={`${t.seeCards}: ${deck.name}`}>
                  {t.seeCards}
                </Link>
                {episode && !isHere && !locked && (
                  <Link to={`/historia/${episode.id}`} className={episode === toWatch ? styles.next : styles.browse}>
                    {episode === toWatch && (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5.5v13l10.5-6.5z" />
                      </svg>
                    )}
                    {t.story.episode(episode.number)}: {enter}
                  </Link>
                )}
                {episode && !isHere && locked && before && (
                  <span className={styles.locked} title={t.progress.locked(before.number)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                    {t.story.episode(episode.number)}
                    {course && `: ${inLanguage(episode.title, course.base_language)}`}
                    <span className={styles.hidden}>: {t.progress.locked(before.number)}</span>
                  </span>
                )}
              </div>
              {isHere && episode && course && (
                <div className={styles.story}>
                  {episode.picture && <img src={episode.picture.image} alt="" />}
                  <div>
                    <p>{t.story.mode}</p>
                    <h3>
                      {t.story.episode(episode.number)}: {inLanguage(episode.title, course.base_language)}
                    </h3>
                    {locked && before ? (
                      <>
                        <p className={styles.locked}>{toWatch && toWatch !== before ? t.story.inOrder : t.progress.locked(before.number)}</p>
                        {toWatch && (
                          <Link to={`/historia/${toWatch.id}`} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                            {t.story.episode(toWatch.number)}: {inLanguage(toWatch.title, course.base_language)}
                          </Link>
                        )}
                      </>
                    ) : (
                      <Link to={`/historia/${episode.id}`} className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
                        {enter}
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
