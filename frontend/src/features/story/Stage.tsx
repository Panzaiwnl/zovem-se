import type { ReactNode } from 'react'
import type { CharacterId } from '../characters/characters'
import { CharacterInteraction } from '../characters/CharacterInteraction'
import { type Cast, clipOf, type Cue, type InteractionState, katAndKimiko } from '../characters/interactions'
import styles from './Stage.module.css'
import type { Picture } from './types'

interface Props {
  cast: Cast
  cue: Cue
  /** What may come next. */
  next: InteractionState[]
  speaker?: CharacterId
  /** Leaves room for what comes below on small screens. */
  short?: boolean
  /** Fills the stage in place of the city and the cast, who are already in it. */
  picture?: Picture
  children: ReactNode
}

/** The city with Julian on the left and Kat or Maggie on the right, under what is said. */
export function Stage({ cast, cue, next, speaker, short = false, picture, children }: Props) {
  const { scenery } = clipOf(cast, cue.state)
  const layout = picture && picture.from === undefined ? styles.whole : scenery || picture ? styles.scenery : ''
  const side = speaker ? (speaker === 'julian' || (cast === katAndKimiko && speaker === 'kat') ? 'left' : 'right') : undefined
  return (
    <div className={`${styles.stage} ${short ? styles.short : ''} ${layout}`}>
      <div className={styles.words} data-speaker={speaker} data-side={side}>
        {children}
      </div>
      {picture ? (
        <img src={picture.image} alt="" className={styles.picture} style={{ objectPosition: `50% ${picture.from ?? 50}%` }} />
      ) : (
        <CharacterInteraction cast={cast} cue={cue} next={next} className={styles.cast} />
      )}
    </div>
  )
}
