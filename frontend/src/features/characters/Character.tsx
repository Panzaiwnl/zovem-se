import styles from './Character.module.css'
import { type CharacterId, type CharacterState, characters, duoPoses, type Poses } from './characters'

interface Props {
  state?: CharacterState
  /** Gives the height. The width follows the drawing. */
  className?: string
}

/** One character. Whatever they say must also be in text. */
export function Character({ id, ...props }: Props & { id: CharacterId }) {
  return <Figure poses={characters[id].poses} {...props} />
}

/** Julian and Kat in the same drawing. */
export function Duo(props: Props) {
  return <Figure poses={duoPoses} {...props} />
}

/**
 * The whole drawing moves at once. The outer box arrives, the inner one
 * breathes and reacts, so that one movement does not cancel the other.
 */
function Figure({ poses, state = 'idle', className = '' }: Props & { poses: Poses }) {
  const { image, width, height } = poses[state] ?? poses.idle
  return (
    <span className={`${styles.figure} ${className}`}>
      <img key={state} src={image} width={width} height={height} alt="" data-state={state} className={styles.body} />
    </span>
  )
}
