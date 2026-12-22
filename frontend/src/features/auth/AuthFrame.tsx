import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../../components/Logo'
import styles from './auth.module.css'
import { coverOf, duoHeaderOf } from '../characters/art'
import { speakerOf } from '../characters/characters'
import { DialogueBubble } from '../characters/DialogueBubble'
import { useCourse } from '../courses/CourseProvider'

interface Props {
  title: string
  /** What to do here. Without it once it is done. */
  subtitle?: string
  onSubmit: () => void
  children: ReactNode
}

/** The drawing on one side and a form on the other, for who is not logged in. */
export function AuthFrame({ title, subtitle, onSubmit, children }: Props) {
  const { code, course, t } = useCourse()
  const speaker = speakerOf(code.split('-')[1])
  // A tall drawing fills the panel. Without one, the wide one of the two goes at the bottom.
  const cover = coverOf(code)
  const header = cover ? undefined : duoHeaderOf(code)

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <div className={styles.page}>
      <aside className={styles.brand} data-art={cover ? speaker : header && 'wide'} style={{ background: header?.background }}>
        <img src={cover ?? header?.image} alt="" className={styles.art} />
        <Link to="/" className={styles.home}>
          <Logo onBrand />
        </Link>
        <p className={styles.headline}>{t.headline}</p>
        <div className={styles.stage}>
          {course?.sample && (
            <div className={styles.sample} data-speaker={speaker}>
              <DialogueBubble
                speaker={speaker}
                text={course.sample.front}
                lang={course.target_language}
                translation={course.sample.translation}
              />
            </div>
          )}
        </div>
      </aside>

      <main className={styles.main}>
        <form className={styles.form} onSubmit={submit}>
          <h1>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {children}
        </form>
      </main>
    </div>
  )
}
