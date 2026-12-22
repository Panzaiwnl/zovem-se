import { createContext, type ReactNode, useContext } from 'react'
import { Link } from 'react-router-dom'
import type { CharacterId } from '../characters/characters'
import { type Pose, poseOf } from '../characters/poses'
import styles from './Scene.module.css'

/** What is the same in every question of a round, around what each one asks. */
interface Round {
  who: CharacterId
  /** The name of the question. */
  title: string
  /** The lesson or the practice it belongs to, above what the card says. */
  from?: ReactNode
  /** How far the person is: the way out, the bar and the part. */
  top: ReactNode
  /** In place of the pose of the question. */
  pose?: Pose
}

export const RoundContext = createContext<Round | undefined>(undefined)

function useRound() {
  const round = useContext(RoundContext)
  if (!round) throw new Error('only inside a round')
  return round
}

/** The whole phone, or a card in the middle of a larger screen. */
export function Stage({ labelledBy, children }: { labelledBy?: string; children: ReactNode }) {
  return (
    <main className={styles.stage}>
      <section className={styles.frame} aria-labelledby={labelledBy}>
        {children}
      </section>
    </main>
  )
}

/** The quiet half of a screen that asks nothing. */
export function Paper({ children }: { children?: ReactNode }) {
  return <div className={styles.paper}>{children}</div>
}

/** What to do next, always at hand. */
export function Foot({ children }: { children: ReactNode }) {
  return <div className={styles.foot}>{children}</div>
}

/** The bar on top of the colors of the city. */
export function RoundTop({ back, backLabel, part, children }: { back: string; backLabel: string; part?: string; children?: ReactNode }) {
  return (
    <div className={styles.top}>
      <Link to={back} aria-label={backLabel} className={styles.leave}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </Link>
      {children}
      {part && <span>{part}</span>}
    </div>
  )
}

/**
 * The colors of the city, with the phrase on a card and whoever says it beside.
 * A low one leaves more room for the words to write or to put together.
 */
export function Scene({ pose, low, children }: { pose: Pose; low?: boolean; children: ReactNode }) {
  const round = useRound()
  return (
    <div className={styles.scene} data-low={low || undefined}>
      {round.top}
      <div className={styles.card}>
        {round.from && <p className={styles.from}>{round.from}</p>}
        {children}
      </div>
      <img src={poseOf(round.who, round.pose ?? pose)} alt="" className={styles.character} />
    </div>
  )
}

/** The quiet half of the screen, where the person answers. */
export function Answer({ children }: { children?: ReactNode }) {
  const { title } = useRound()
  return (
    <div className={styles.answer}>
      <h1 id="kind">{title}</h1>
      {children}
    </div>
  )
}
