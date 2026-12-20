import styles from './Character.module.css'
import type { CharacterId } from './characters'
import { type Cast, clipOf, julianAndKat } from './interactions'
import { useMotion } from './motion'

interface Props {
  /** Who is drawn: Julian with Kat, Maggie, Facundo, Archie, Kimiko or Rémy, or Kat with Kimiko. */
  cast?: Cast
  state?: 'idle' | 'greeting' | 'high_five'
  /** Gives the height. The width follows the drawing. */
  className?: string
}

/** The two together, standing still. Whatever they say must also be in text. */
export function Duo({ cast = julianAndKat, state = 'idle', className = '' }: Props) {
  const motion = useMotion()
  const clip = clipOf(cast, state)
  const image = clip.poster ?? clip.image
  return (
    <span className={`${styles.figure} ${className}`} data-still={!motion || undefined}>
      <img src={image} width={clip.width} height={clip.height} alt="" data-state={state} className={styles.body} />
    </span>
  )
}

/** Each one alone, drawn for it: on the home page and at the door. */
const alone: Record<CharacterId, { image: string; width: number; height: number }> = {
  julian: { image: '/characters/solo/julian.webp', width: 651, height: 900 },
  kat: { image: '/characters/solo/kat.webp', width: 689, height: 900 },
  maggie: { image: '/characters/solo/maggie.webp', width: 697, height: 900 },
  facundo: { image: '/characters/solo/facundo.webp', width: 402, height: 900 },
  archie: { image: '/characters/solo/archie.webp', width: 377, height: 900 },
  kimiko: { image: '/characters/solo/kimiko.webp', width: 335, height: 900 },
  remy: { image: '/characters/solo/remy.webp', width: 447, height: 900 },
}

/** Whoever speaks the language learned, alone. */
export function Solo({ id, className = '' }: { id: CharacterId; className?: string }) {
  const motion = useMotion()
  const { image, width, height } = alone[id]
  return (
    <span className={`${styles.figure} ${className}`} data-still={!motion || undefined} style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={image} width={width} height={height} alt="" className={styles.body} />
    </span>
  )
}
