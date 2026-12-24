import { useState } from 'react'
import { useTexts } from '../courses/CourseProvider'
import type { Drill } from '../practice/drills'
import type { PhrasePattern } from './patterns'
import styles from './PatternBox.module.css'

interface Props {
  lang: string
  pattern?: PhrasePattern
  drill?: Drill
}

function Highlighted({ text, highlight }: { text: string; highlight: string }) {
  const index = text.toLocaleLowerCase().indexOf(highlight.toLocaleLowerCase())
  if (index === -1) return <>{text}</>
  const end = index + highlight.length
  return (
    <>
      {text.slice(0, index)}
      <mark className={styles.mark}>{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  )
}

export function PatternBox({ lang, pattern, drill }: Props) {
  const t = useTexts()
  const [selected, setSelected] = useState(0)

  if (!pattern && !drill) return null

  const variant = pattern?.variants[selected] ?? pattern?.variants[0]

  return (
    <section className={styles.box} aria-label={t.patternTitle}>
      <p className={styles.title}>{t.patternTitle}</p>
      {pattern && variant ? (
        <>
          <div className={styles.tabs} role="tablist" aria-label={t.patternTitle}>
            {pattern.variants.map((v, i) => (
              <button
                key={v.form}
                type="button"
                role="tab"
                aria-selected={i === selected}
                className={i === selected ? styles.tabActive : styles.tab}
                onClick={() => setSelected(i)}
              >
                {t.patternForms[v.form]}
              </button>
            ))}
          </div>
          <p className={styles.phrase} lang={lang}>
            <Highlighted text={variant.text} highlight={variant.highlight} />
          </p>
          <p className={styles.translation}>{variant.translation}</p>
          <p className={styles.tip}>{variant.tip}</p>
        </>
      ) : (
        drill && (
          <p className={styles.tip}>
            <span className={styles.base} lang={lang}>
              {drill.base} → <mark className={styles.mark}>{drill.answer}</mark>
            </span>{' '}
            {drill.why}
          </p>
        )
      )}
    </section>
  )
}
