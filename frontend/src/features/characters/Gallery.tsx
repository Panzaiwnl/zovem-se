import { useState } from 'react'
import { Choices } from '../../components/Choices'
import { Character, Duo } from './Character'
import { characterStates, type CharacterState } from './characters'
import styles from './Gallery.module.css'

/** Every state side by side. Only opens while developing. */
export function Gallery() {
  const [state, setState] = useState<CharacterState>('idle')
  return (
    <main className={styles.page}>
      <h1>Julian e Kat</h1>
      <Choices
        legend="Estado"
        value={state}
        options={characterStates.map((value) => ({ value, label: value }))}
        onChange={setState}
      />
      <div className={styles.stage}>
        <Character id="julian" state={state} className={styles.figure} />
        <Character id="kat" state={state} className={styles.figure} />
        <Duo state={state} className={styles.figure} />
      </div>
    </main>
  )
}
