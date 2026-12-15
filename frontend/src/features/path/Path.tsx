import { Link } from 'react-router-dom'
import type { Deck } from '../../api/decks'
import buttonStyles from '../../components/Button.module.css'
import { CityPattern } from '../../components/CityPattern'
import { useMe } from '../auth/useAuth'
import { Solo } from '../characters/Character'
import type { CharacterId } from '../characters/characters'
import { useCourse } from '../courses/CourseProvider'
import { useStoryProgress } from '../story/progress'
import { inLanguage, progressKey, seasonOf } from '../story/story'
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
  const here = decks.findIndex((deck) => deck.seen_count < deck.card_count)

  return (
    <ol className={styles.path}>
      {decks.map((deck, i) => {
        const isHere = i === here
        const fresh = deck.card_count - deck.seen_count
        const episode = season?.episodes.find((e) => e.situation === deck.situation)
        const { step, finished } = (season && episode && progress[progressKey(season, code, episode)]) || {}
        const enter = step ? t.story.resume : finished ? t.story.replay : t.story.start
        // An episode opens once the one before it is over.
        const before = season && episode && season.episodes[season.episodes.indexOf(episode) - 1]
        const locked = Boolean(season && before && !progress[progressKey(season, code, before)]?.finished)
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
              {fresh === 0 && (
                <svg viewBox="0 0 24 24" className={styles.check} aria-hidden="true">
                  <path d="m6 12.500 4 4 8-9" />
                </svg>
              )}
            </span>
            <div className={styles.about}>
              <Link to={`/estudar/${deck.id}`} className={styles.deck}>
                <span className={styles.name}>{deck.name}</span>
                <span className={styles.count}>
                  {deck.due_count > 0 && <strong>{t.toReview(deck.due_count)}</strong>}
                  {deck.due_count > 0 && fresh > 0 && ', '}
                  {fresh > 0 && t.newCards(fresh)}
                  {deck.due_count === 0 && fresh === 0 && t.home.upToDate}
                </span>
              </Link>
              <div className={styles.more}>
                {isHere && (
                  <Link to={`/estudar/${deck.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                    {t.study}
                  </Link>
                )}
                <Link to={`/baralhos/${deck.id}`} className={styles.browse} aria-label={`${t.seeCards}: ${deck.name}`}>
                  {t.seeCards}
                </Link>
                {episode && !isHere && !locked && (
                  <Link to={`/historia/${episode.id}`} className={styles.browse}>
                    {t.story.episode(episode.number)}: {enter}
                  </Link>
                )}
                {episode && !isHere && locked && before && (
                  <span className={styles.locked}>
                    {t.story.episode(episode.number)}: {t.progress.locked(before.number)}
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
                      <p className={styles.locked}>{t.progress.locked(before.number)}</p>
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
