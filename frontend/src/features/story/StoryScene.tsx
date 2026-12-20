import type { ReactNode } from 'react'
import type { CharacterId } from '../characters/characters'
import { useMotion } from '../characters/motion'
import { type Pose, poseOf } from '../characters/poses'
import styles from './StoryScene.module.css'
import type { Picture } from './types'

interface Props {
  /** The way out and how far the person is. */
  top: ReactNode
  heading: ReactNode
  /** Who is there, from left to right, and what each one does. */
  cast: [CharacterId, Pose][]
  speaker?: CharacterId
  /** Leaves room for the question below. */
  low?: boolean
  /** In place of the characters, who are already in it. */
  picture?: Picture
  /** What is said. */
  children?: ReactNode
}

/** The colors of the city, with what is said over the two characters, or a drawing of the place. */
export function StoryScene({ top, heading, cast, speaker, low, picture, children }: Props) {
  const moves = useMotion()
  return (
    <div className={styles.scene} data-low={low || undefined}>
      {top}
      <div className={styles.heading}>{heading}</div>
      {picture ? (
        <img
          src={picture.image}
          alt=""
          className={styles.picture}
          // A tall drawing shows only the part that matters.
          style={picture.from === undefined ? undefined : { aspectRatio: '5 / 4', objectPosition: `50% ${picture.from}%` }}
        />
      ) : (
        <>
          {children && (
            <div className={styles.words} data-side={speaker && (cast[0][0] === speaker ? 'left' : 'right')}>
              {children}
            </div>
          )}
          <div className={styles.cast}>
            {cast.map(([who, pose]) => (
              <img
                key={`${who}-${pose}`}
                src={poseOf(who, pose)}
                alt=""
                data-quiet={(speaker && speaker !== who) || undefined}
                data-moves={moves || undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
