import styles from './Character.module.css'
import { type Cast, clipOf, julianAndKat } from './interactions'

interface Props {
  /** Who is drawn: Julian with Kat, or with Maggie. */
  cast?: Cast
  state?: 'idle' | 'greeting' | 'high_five'
  /** Gives the height. The width follows the drawing. */
  className?: string
}

/** The two together, standing still. Whatever they say must also be in text. */
export function Duo({ cast = julianAndKat, state = 'idle', className = '' }: Props) {
  const clip = clipOf(cast, state)
  const image = clip.poster ?? clip.image
  return (
    <span className={`${styles.figure} ${className}`}>
      <img src={image} width={clip.width} height={clip.height} alt="" data-state={state} className={styles.body} />
    </span>
  )
}

/**
 * One of the two alone: Julian is always on the left of the drawings, Kat or
 * Maggie on the right, so half of the drawing is enough.
 */
export function Solo({ cast = julianAndKat, who, className = '' }: Omit<Props, 'state'> & { who: 'left' | 'right' }) {
  const clip = clipOf(cast, 'idle')
  const image = clip.poster ?? clip.image
  return (
    <span
      className={`${styles.figure} ${styles.solo} ${className}`}
      style={{ aspectRatio: `${clip.width / 2} / ${clip.height}` }}
      data-who={who}
    >
      <img src={image} width={clip.width} height={clip.height} alt="" className={styles.body} />
    </span>
  )
}
