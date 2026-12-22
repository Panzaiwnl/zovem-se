import { useQuery } from '@tanstack/react-query'
import { type KeyboardEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useDismiss } from '../../components/useDismiss'
import { useCourse } from '../courses/CourseProvider'
import { addRecent, drawsPlaceFlags, type Emoji, findEmoji, isPlaceFlag, keepEmoji, keptEmoji, loadEmoji, tones, withTone } from './emoji'
import styles from './EmojiPicker.module.css'

/** One for each group of data/list.json. */
const signs = ['😀', '🐻', '🍔', '⚽', '🚗', '💡', '❤️', '🏁']

interface Props {
  disabled?: boolean
  onPick: (emoji: string) => void
}

/** A button that opens the emoji under the closest positioned element around it. */
export function EmojiPicker({ disabled, onPick }: Props) {
  const { t } = useCourse()
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, close, wrap, trigger)

  return (
    <div ref={wrap}>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label={t.emoji.open}
        title={t.emoji.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8 14.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9v.6M15 9v.6" />
        </svg>
      </button>
      {open && <Panel id={id} disabled={disabled} onPick={onPick} />}
    </div>
  )
}

function Panel({ id, disabled, onPick }: Props & { id: string }) {
  const { code, t } = useCourse()
  const language = code.split('-')[0]
  const { data, isError, isFetching, refetch } = useQuery({ queryKey: ['emoji', language], queryFn: () => loadEmoji(language), staleTime: Infinity })
  const panel = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState('')
  const [kept, setKept] = useState(keptEmoji)
  // The order does not change while the panel is open, so that nothing moves under the finger.
  const [recent] = useState(kept.recent)
  const [group, setGroup] = useState(recent.length ? -1 : 0)

  useEffect(() => {
    // The part under the edge of the window, or under the menu of the phone, comes into view.
    panel.current?.scrollIntoView?.({ block: 'nearest' })
    // With a finger, the keyboard would open over the emoji.
    if (!window.matchMedia?.('(pointer: coarse)').matches) search.current?.focus({ preventScroll: true })
  }, [])

  function keep(changes: Partial<typeof kept>) {
    setKept({ ...kept, ...changes })
    keepEmoji(changes)
  }

  function pick(char: string) {
    if (disabled) return
    keep({ recent: addRecent(kept.recent, char) })
    onPick(char)
  }

  const groups = useMemo(() => data && (drawsPlaceFlags() ? data : data.map((emoji) => emoji.filter(({ char }) => !isPlaceFlag(char)))), [data])
  const searching = typed.trim() !== ''
  const toned = ({ char, name, toned }: Emoji) => ({ char: toned ? withTone(char, kept.tone) : char, name })
  const shown = !groups ? [] : searching ? findEmoji(groups, typed).map(toned) : group < 0 ? named(groups, recent) : groups[group].map(toned)
  const title = group < 0 ? t.emoji.recent : t.emoji.groups[group]

  return (
    <div ref={panel} id={id} className={styles.panel} role="dialog" aria-label={t.emoji.open}>
      <input
        ref={search}
        type="search"
        className={styles.search}
        aria-label={t.emoji.search}
        placeholder={t.emoji.search}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return
          // Enter would send the form around.
          event.preventDefault()
          if (searching && shown[0] && !event.nativeEvent.isComposing) pick(shown[0].char)
        }}
      />
      <div className={styles.groups}>
        {(recent.length ? [-1, ...signs.keys()] : [...signs.keys()]).map((option) => {
          const name = option < 0 ? t.emoji.recent : t.emoji.groups[option]
          return (
            <button
              key={option}
              type="button"
              aria-label={name}
              title={name}
              aria-pressed={!searching && group === option}
              onClick={() => {
                setTyped('')
                setGroup(option)
              }}
            >
              {option < 0 ? '🕘' : signs[option]}
            </button>
          )
        })}
      </div>
      {isError && !isFetching ? (
        <div className={styles.note} role="alert">
          <p>{t.emoji.failed}</p>
          <button type="button" onClick={() => refetch()}>
            {t.retry}
          </button>
        </div>
      ) : !groups ? (
        <p className={styles.note} role="status">
          {t.loading}
        </p>
      ) : shown.length ? (
        <Grid key={searching ? `=${typed}` : group} label={searching ? t.emoji.search : title} emoji={shown} onPick={pick} />
      ) : (
        <p className={styles.note} role="status">
          {t.emoji.none}
        </p>
      )}
      <div className={styles.tones} role="group" aria-label={t.emoji.tone}>
        {tones.map((tone, i) => (
          <button key={tone} type="button" aria-label={t.emoji.tones[i]} title={t.emoji.tones[i]} aria-pressed={kept.tone === tone} onClick={() => keep({ tone })}>
            {withTone('✋', tone)}
          </button>
        ))}
      </div>
    </div>
  )
}

interface Shown {
  char: string
  name: string
}

/** The recent ones are kept with their tone, and get their names back here. */
function named(groups: Emoji[][], chars: string[]): Shown[] {
  const names = new Map(groups.flat().map(({ char, name }) => [char, name]))
  const base = (char: string) => char.replace(/[🏻-🏿]/gu, '')
  const bare = new Map([...names].map(([char, name]) => [char.replaceAll('\uFE0F', ''), name]))
  return chars.flatMap((char) => {
    const name = names.get(char) ?? bare.get(base(char).replaceAll('\uFE0F', ''))
    return name ? [{ char, name }] : []
  })
}

/** One stop for the Tab key. The arrows move inside. */
function Grid({ label, emoji, onPick }: { label: string; emoji: Shown[]; onPick: (char: string) => void }) {
  const [at, setAt] = useState(0)

  function move(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = [...event.currentTarget.children] as HTMLElement[]
    const inRow = buttons.findIndex((button) => button.offsetTop !== buttons[0].offsetTop)
    const columns = inRow < 0 ? buttons.length : inRow
    const steps: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -at, End: buttons.length - 1 - at }
    const step = steps[event.key]
    if (step === undefined) return
    event.preventDefault()
    buttons[at + step]?.focus()
  }

  return (
    <div className={styles.grid} role="group" aria-label={label} onKeyDown={move}>
      {emoji.map(({ char, name }, i) => (
        <button key={char} type="button" aria-label={name} title={name} tabIndex={i === at ? 0 : -1} onFocus={() => setAt(i)} onClick={() => onPick(char)}>
          {char}
        </button>
      ))}
    </div>
  )
}
