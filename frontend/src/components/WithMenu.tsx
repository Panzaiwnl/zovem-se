import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { fetchFriends } from '../api/friends'
import { fetchQueue, fetchStats } from '../api/study'
import { useCourse } from '../features/courses/CourseProvider'
import { placeOf } from '../features/culture/places'
import { Curiosity, Where } from '../features/culture/Where'
import { questsOf } from '../features/progress/progress'
import { Icon } from './Icon'
import styles from './WithMenu.module.css'

/** Lessons and exercises come first. Each place also stands for the pages under it. */
const places = [
  { id: 'learn', to: '/', icon: 'read', under: ['/baralhos'] },
  { id: 'practice', to: '/treinar', icon: 'practice', under: [] },
  { id: 'quests', to: '/missoes', icon: 'goal', under: [] },
  { id: 'friends', to: '/amigos', icon: undefined, under: ['/amigos'] },
  { id: 'more', to: '/mais', icon: undefined, under: ['/cultura', '/configuracoes', '/fichas'] },
] as const

/**
 * The menu of who logged in: at the left on a computer, at the bottom on a
 * phone. Lessons, reviews and episodes go without it, to keep the mind on them.
 */
export function WithMenu({ children }: { children?: ReactNode }) {
  const { code, isSaving, t } = useCourse()
  const { pathname } = useLocation()
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const friends = useQuery({
    queryKey: ['account', 'friends'],
    queryFn: fetchFriends,
    staleTime: 30_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  })
  const due = today.data?.cards.filter((card) => !card.new).length ?? 0
  const quests = stats.data && today.data ? questsOf(stats.data, today.data.cards.length) : []
  const left = quests.filter((quest) => quest.done < quest.target).length
  const incoming = friends.data?.incoming.length ?? 0
  const unread = friends.data?.friends.reduce((sum, person) => sum + (person.unread ?? 0), 0) ?? 0
  const socialCount = incoming + unread
  const notes: Partial<Record<(typeof places)[number]['id'], { short: number; long: string }>> = {
    practice: due > 0 ? { short: due, long: t.toReview(due) } : undefined,
    quests: left > 0 ? { short: left, long: t.menu.questsLeft(left) } : undefined,
    friends: socialCount > 0 ? { short: socialCount, long: t.menu.friendRequests(socialCount) } : undefined,
  }
  // The culture page already shows all of it, larger.
  const place = pathname === '/cultura' ? undefined : placeOf(code)

  return (
    <div className={styles.shell}>
      <div className={styles.menu}>
        <nav aria-label={t.menu.label}>
          <ul>
            {places.map(({ id, to, icon, under }) => {
              const here = pathname === to || under.some((path) => pathname.startsWith(path))
              const note = notes[id]
              return (
                <li key={id}>
                  <Link
                    to={to}
                    aria-current={here ? 'page' : undefined}
                    aria-label={note ? `${t.menu[id]}: ${note.long}` : t.menu[id]}
                    title={t.menu[id]}
                  >
                    {icon ? (
                      <Icon name={icon} size={1.875} />
                    ) : id === 'friends' ? (
                      <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="30" height="30" data-dots="" aria-hidden="true">
                        <circle cx="5" cy="12" r="2.25" />
                        <circle cx="12" cy="12" r="2.25" />
                        <circle cx="19" cy="12" r="2.25" />
                      </svg>
                    )}
                    <span className={styles.name}>{t.menu[id]}</span>
                    {note && <span className={styles.note}>{note.short}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
        {place && (
          <aside className={styles.map} aria-label={t.culture.where}>
            <Link to="/cultura">{t.culture.where}</Link>
            <Where />
          </aside>
        )}
        {place && (
          <aside className={styles.curiosity} aria-label={t.culture.didYouKnow}>
            <h2>{t.culture.didYouKnow}</h2>
            <Curiosity />
          </aside>
        )}
      </div>
      <div className={styles.page}>{children ?? <Outlet />}</div>
    </div>
  )
}
