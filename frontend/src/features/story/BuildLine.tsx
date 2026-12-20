import { useEffect, useMemo, useState } from 'react'
import { Button } from '../../components/Button'
import { useTexts } from '../courses/CourseProvider'
import { useDragWords } from '../practice/useDragWords'
import { shuffle } from '../practice/exercises'
import styles from './BuildLine.module.css'
import type { Build } from './types'

interface Props {
  build: Build
  /** Language of the words. */
  lang: string
  /** Name of the language, to say what to write. */
  language: string
  solved: boolean
  missed: boolean
  onTry: (right: boolean) => void
}

/** A line in pieces, to put in order. What is wrong turns red and can be changed: nothing here is graded. */
export function BuildLine({ build, lang, language, solved, missed, onTry }: Props) {
  const t = useTexts()
  const { words } = build
  const bank = useMemo(() => {
    const pieces = build.extra ? [...words, build.extra] : words
    // In the right order there would be nothing to do.
    for (let i = 0; i < 20; i++) {
      const out = shuffle(pieces, Math.random)
      if (words.some((w, k) => out[k] !== w)) return out
    }
    return [...pieces].reverse()
  }, [build.id])
  // For each place, the position in the bank of the word put there.
  const [placed, setPlaced] = useState<(number | undefined)[]>(() => words.map(() => undefined))
  const full = placed.every((p) => p !== undefined)
  const right = (gap: number) => bank[placed[gap] ?? -1] === words[gap]

  function put(word: number, gap = placed.indexOf(undefined)) {
    if (gap < 0 || solved) return
    setPlaced(placed.map((p, i) => (i === gap ? word : p === word ? undefined : p)))
  }
  const { dragging, handlers } = useDragWords(put, solved)

  // With the last word in its place, it is checked.
  useEffect(() => {
    if (full && !solved) onTry(words.every((_, i) => right(i)))
  }, [placed])

  return (
    <div className={styles.build}>
      <h2>{t.story.build(language)}</h2>
      <p className={styles.line} lang={lang}>
        {placed.map((word, gap) => (
          <button
            key={gap}
            type="button"
            data-gap={gap}
            data-result={full ? (right(gap) ? 'right' : 'wrong') : undefined}
            className={styles.slot}
            aria-label={word === undefined ? t.story.emptyPlace(gap + 1) : bank[word]}
            disabled={solved || word === undefined}
            onClick={() => setPlaced(placed.map((p, i) => (i === gap ? undefined : p)))}
          >
            {word === undefined ? '\u00a0' : bank[word]}
          </button>
        ))}
      </p>
      {!solved && (
        <p className={styles.tiles} lang={lang}>
          {bank.map((word, i) => (
            <button key={i} type="button" className={styles.tile} data-used={placed.includes(i) || undefined} data-dragging={dragging?.word === i || undefined} disabled={placed.includes(i)} {...handlers(i)}>
              {word}
            </button>
          ))}
        </p>
      )}
      {dragging && (
        <span className={`${styles.tile} ${styles.ghost}`} style={{ left: dragging.x, top: dragging.y }} aria-hidden="true">
          {bank[dragging.word]}
        </span>
      )}
      <p role="status" className={styles.feedback}>
        {solved ? <strong>{t.story.right}</strong> : full ? <><strong>{t.story.almost}</strong> {t.story.buildAgain}</> : t.story.buildHelp}
      </p>
      {missed && !solved && (
        <Button variant="quiet" onClick={() => {
          // The same word twice is never in a line, so the first one is it.
          setPlaced(words.map((w) => bank.indexOf(w)))
        }}>
          {t.story.showAnswer}
        </Button>
      )}
    </div>
  )
}
