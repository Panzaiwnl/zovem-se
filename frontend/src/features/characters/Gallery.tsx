import { Duo } from './Character'
import { CharacterInteraction } from './CharacterInteraction'
import styles from './Gallery.module.css'
import { type Cast, type InteractionState, julianAndKat, julianAndMaggie } from './interactions'
import { julianAndKatV2 } from './interactionsV2'

const casts: [string, Cast][] = [
  ['Julian e Kat', julianAndKat],
  ['Julian e Maggie', julianAndMaggie],
  ['Julian e Kat, desenhos antigos', julianAndKatV2],
]

/** Every state of every cast, the old drawings included. Only opens while developing. */
export function Gallery() {
  return (
    <main className={styles.page}>
      {casts.map(([name, cast]) => (
        <section key={name}>
          <h1>{name}</h1>
          {cast !== julianAndKatV2 && (
            <div className={styles.stage}>
              <Duo cast={cast} className={styles.figure} />
              <Duo cast={cast} state="high_five" className={styles.figure} />
            </div>
          )}
          <div className={styles.clips}>
            {(Object.keys(cast.clips) as InteractionState[]).map((state) => (
              <figure key={state}>
                <CharacterInteraction cast={cast} cue={{ id: state, state }} className={styles.clip} />
                <figcaption>
                  {state} ({cast.clips[state]?.kind})
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
