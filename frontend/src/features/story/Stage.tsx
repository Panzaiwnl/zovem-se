import type { ReactNode } from 'react'
import type { CharacterId } from '../characters/characters'
import { CharacterInteraction } from '../characters/CharacterInteraction'
import { clipOf, type Cue, type InteractionState, julianAndKat } from '../characters/interactions'
import styles from './Stage.module.css'

interface Props {
  cue: Cue
  /** What may come next. */
  next: InteractionState[]
  speaker?: CharacterId
  /** Leaves room for what comes below on small screens. */
  short?: boolean
  children: ReactNode
}

/** The city with Julian on the left and Kat on the right, under what is said. */
export function Stage({ cue, next, speaker, short = false, children }: Props) {
  const { scenery } = clipOf(julianAndKat, cue.state)
  return (
    <div className={`${styles.stage} ${short ? styles.short : ''} ${scenery ? styles.scenery : ''}`}>
      <div className={styles.words} data-speaker={speaker}>
        {children}
      </div>
      <CharacterInteraction cue={cue} next={next} className={styles.cast} />
    </div>
  )
}
