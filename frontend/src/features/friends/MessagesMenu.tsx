import { useQuery } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { fetchFriends, type Friend, friendPhotoOf } from '../../api/friends'
import { useMe } from '../auth/useAuth'
import { type CharacterId, characters } from '../characters/characters'
import { useCourse } from '../courses/CourseProvider'
import { Avatar } from '../profile/Avatar'
import { type AvatarColor, avatarColors } from '../profile/profile'
import styles from './MessagesMenu.module.css'
import { useFriendsMessageSound } from './messageSound'

function avatarOf(friend: Friend): { who?: CharacterId; color: AvatarColor; photo?: string } {
  const who = (Object.keys(characters) as CharacterId[]).find((c) => c === friend.avatar)
  const color = (Object.keys(avatarColors) as AvatarColor[]).find((c) => c === friend.avatar_color) ?? 'green'
  return { who, color, photo: friendPhotoOf(friend) }
}

/** Chat icon in the header with unread badge and quick access to recent conversations. */
export function MessagesMenu() {
  const id = useId()
  const { code, t } = useCourse()
  const f = t.friends
  const { data: me } = useMe()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  const list = useQuery({
    queryKey: ['account', 'friends'],
    queryFn: fetchFriends,
    enabled: Boolean(me),
    staleTime: 30_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  })

  useFriendsMessageSound(list.data?.friends, /^\/amigos\/([^/]+)/.exec(pathname)?.[1])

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

  if (!me) return null

  const friends = list.data?.friends ?? []
  const unreadTotal = friends.reduce((sum, person) => sum + (person.unread ?? 0), 0)
  const timeFormat = new Intl.DateTimeFormat(code.split('-')[0], { hour: '2-digit', minute: '2-digit' })

  return (
    <div ref={wrap} className={styles.wrap}>
      <button
        ref={button}
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={`${id}-messages`}
        aria-label={unreadTotal > 0 ? `${f.messages}: ${unreadTotal}` : f.messages}
        title={f.messages}
        onClick={() => setOpen((now) => !now)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {unreadTotal > 0 && <span className={styles.badge}>{unreadTotal}</span>}
      </button>

      <div id={`${id}-messages`} className={styles.popover} hidden={!open}>
        {open && (
          <>
            <div className={styles.head}>
              <strong>{f.messages}</strong>
              <Link to="/amigos" onClick={() => setOpen(false)}>
                {t.menu.friends}
              </Link>
            </div>
            {friends.length === 0 ? (
              <p className={styles.empty}>{f.empty}</p>
            ) : (
              <ul className={styles.items}>
                {friends.slice(0, 6).map((person) => {
                  const av = avatarOf(person)
                  const last = person.last_message
                  return (
                    <li key={person.id}>
                      <Link to={`/amigos/${person.id}`} onClick={() => setOpen(false)}>
                        <Avatar who={av.who} color={av.color} photo={av.photo} size={2.25} />
                        <div className={styles.meta}>
                          <div className={styles.row}>
                            <strong>{person.display_name || `@${person.username}`}</strong>
                            {last && <time dateTime={last.created_at}>{timeFormat.format(new Date(last.created_at))}</time>}
                          </div>
                          <span className={styles.preview}>
                            {last ? `${last.mine ? `${f.youPrefix} ` : ''}${last.body}` : `@${person.username}`}
                          </span>
                        </div>
                        {person.unread ? <span className={styles.count}>{person.unread}</span> : null}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  )
}
