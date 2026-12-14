import { type CSSProperties, useEffect } from 'react'
import styles from './CharacterInteraction.module.css'
import { type Cast, clipOf, type Cue, type InteractionState, julianAndKat } from './interactions'
import { useMotion } from './motion'
import { type Drawing, load, useDrawings, useInteraction } from './useInteraction'

interface Props {
  cue: Cue
  cast?: Cast
  /** What may come next, to have it ready. */
  next?: InteractionState[]
  /** Gives the size of the box. The drawing follows its height. */
  className?: string
}

/**
 * The characters reacting to what happens. They only decorate: whatever they
 * say or mean must also be in text.
 */
export function CharacterInteraction({ cue, cast = julianAndKat, next = [], className = '' }: Props) {
  const moves = useMotion()
  const state = useInteraction(cast, cue)
  const wanted = clipOf(cast, state)
  const drawings = useDrawings(wanted, cue.id)

  const upcoming = [cue.rest, ...next].flatMap((s) => (s ? clipOf(cast, s).image : [])).join(' ')
  useEffect(() => {
    // After the one to show now, which matters more.
    load(wanted.image)
      .catch(() => {})
      .then(() => {
        for (const image of upcoming.split(' ').filter(Boolean)) load(image).catch(() => {})
      })
  }, [wanted.image, upcoming])

  return (
    <span className={`${styles.box} ${className}`} data-state={state} aria-hidden="true">
      {drawings.map(({ key, clip }, i) => (
        <Strip key={key} clip={clip} moves={moves} leaving={i < drawings.length - 1} />
      ))}
    </span>
  )
}

function Strip({ clip, moves, leaving }: Omit<Drawing, 'key'> & { moves: boolean; leaving: boolean }) {
  const playing = !moves ? '' : !clip.loop ? styles.once : clip.calm ? styles.calm : styles.loop
  return (
    <span
      className={`${styles.drawing} ${clip.scenery ? styles.scenery : ''} ${leaving ? styles.leaving : ''} ${playing}`}
      style={
        {
          aspectRatio: `${clip.width} / ${clip.height}`,
          backgroundImage: `url("${clip.image}")`,
          backgroundSize: `${clip.frames * 100}% 100%`,
          backgroundPositionX: `${(clip.still / (clip.frames - 1)) * 100}%`,
          '--frames': clip.frames,
          '--turn': `${clip.durationMs}ms`,
        } as CSSProperties
      }
    />
  )
}
