import { useQuery } from '@tanstack/react-query'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { fetchStats } from '../../api/study'
import { Icon } from '../../components/Icon'
import { useMe } from '../auth/useAuth'
import { useCourse } from '../courses/CourseProvider'
import { answersToday, levelOf, useDailyGoal, xpOf } from './progress'
import styles from './Standing.module.css'
import { useRewardSound } from './useRewardSound'

/** Days in a row and level, on every screen, each opening what is behind it. The flame is out until something is done today. */
export function Standing() {
  const { t, code } = useCourse()
  const p = t.progress
  const { data: me } = useMe()
  const { data: stats } = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const { goal } = useDailyGoal()
  useRewardSound(stats, code)
  if (!stats || !me) return null
  const xp = xpOf(stats)
  const { level, into, needed } = levelOf(xp)
  const answers = answersToday(stats)
  const out = !stats.studied_today || undefined
  return (
    <div className={styles.standing}>
      <Popover label={t.streak(stats.streak)} out={out} face={<><Icon name="streak" size={1.75} /> {stats.streak}</>}>
        <p className={styles.title} data-out={out}>
          <Icon name="streak" size={3} />
          <span>
            <strong>{t.streak(stats.streak)}</strong>
            {stats.best_streak > 0 && <small>{p.bestStreak(stats.best_streak)}</small>}
          </span>
        </p>
        <p>{stats.studied_today ? p.streakSafe : stats.streak > 0 ? t.keepStreak : p.startStreak}</p>
        <p className={styles.how}>{p.howStreak}</p>
      </Popover>
      <Popover label={p.level(level)} className={styles.level} face={<><Icon name="level" size={1.75} /> {level}</>}>
        <p className={styles.title}>
          <Icon name="level" size={3} />
          <span>
            <strong>{p.level(level)}</strong>
            <small>{xp} XP</small>
          </span>
        </p>
        <progress value={into} max={needed} aria-hidden="true" />
        <p>{p.toNext(needed - into)}</p>
        <p>
          <strong>{p.goal}:</strong> {answers >= goal ? p.goalMet : p.goalAnswers(answers, goal)}
        </p>
        <p className={styles.how}>{p.howXp}</p>
      </Popover>
    </div>
  )
}

interface PopoverProps {
  label: string
  /** What the button shows. */
  face: ReactNode
  /** Nothing done today yet. */
  out?: boolean
  className?: string
  children: ReactNode
}

function Popover({ label, face, out, className = '', children }: PopoverProps) {
  const id = useId()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false)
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

  return (
    <div ref={wrap} className={`${styles.wrap} ${className}`}>
      <button
        ref={button}
        type="button"
        className={styles.trigger}
        data-out={out}
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        title={label}
        onClick={() => setOpen((now) => !now)}
      >
        {face}
      </button>
      <div id={id} role="group" aria-label={label} className={styles.popover} hidden={!open}>
        {open && children}
      </div>
    </div>
  )
}
