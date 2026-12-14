import type { ReactNode } from 'react'
import { CityPattern } from '../../components/CityPattern'
import { Character, Duo } from '../characters/Character'
import styles from './Stage.module.css'
import type { Scene } from './story'

interface Props {
  scene: Scene
  /** Leaves room for what comes below on small screens. */
  short?: boolean
  children: ReactNode
}

/** The city with Julian on the left and Kat on the right, under what is said. */
export function Stage({ scene, short = false, children }: Props) {
  return (
    <div className={`${styles.stage} ${short ? styles.short : ''}`}>
      <CityPattern className={styles.pattern} />
      <div className={styles.words}>{children}</div>
      <div className={styles.cast} data-speaker={scene.speaker}>
        {scene.together ? (
          <Duo state={scene.together} className={styles.duo} />
        ) : (
          <>
            <Character id="julian" state={scene.julian} className={styles.julian} />
            <Character id="kat" state={scene.kat} className={styles.kat} />
          </>
        )}
      </div>
    </div>
  )
}
