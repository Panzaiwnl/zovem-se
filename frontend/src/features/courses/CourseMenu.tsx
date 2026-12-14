import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Flag } from '../../components/Flag'
import styles from './CourseMenu.module.css'
import { CoursePicker } from './CoursePicker'
import { useCourse } from './CourseProvider'

/** The flag of the current course, which opens the list of all of them. */
export function CourseMenu() {
  const id = useId()
  const navigate = useNavigate()
  const { code, course, courses, error, t } = useCourse()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  // Decks and episodes belong to one course, so a new one starts at home.
  const shown = useRef(code)
  useEffect(() => {
    if (shown.current === code) return
    shown.current = code
    if (!open) return
    setOpen(false)
    navigate('/')
  }, [code, open, navigate])

  // The list says what went wrong when the course could not be saved.
  useEffect(() => {
    if (error) setOpen(true)
  }, [error])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (courses.length < 2 && !error) return null

  return (
    <div ref={menu}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={course ? `${t.home.changeCourse}: ${course.name}` : t.home.changeCourse}
        title={t.home.changeCourse}
        onClick={() => setOpen(!open)}
      >
        {course && <Flag language={course.target_language} />}
        <span className={styles.name}>{course?.name}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div id={`${id}-list`} className={styles.list} hidden={!open}>
        {open && <CoursePicker />}
      </div>
    </div>
  )
}
