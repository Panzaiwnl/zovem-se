import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { fetchQueue, fetchStats } from '../api/study'
import { useMe } from '../features/auth/useAuth'
import { useCourse } from '../features/courses/CourseProvider'
import { placeOf } from '../features/culture/places'
import { Curiosity, Where } from '../features/culture/Where'
import { Avatar } from '../features/profile/Avatar'
import { profileOf } from '../features/profile/profile'
import { questsOf } from '../features/progress/progress'
import { Icon } from './Icon'
import styles from './WithMenu.module.css'

/** Lessons and exercises come first. Each place also stands for the pages under it. */
const places = [
  { id: 'learn', to: '/', icon: 'read', under: ['/baralhos'] },
  { id: 'practice', to: '/treinar', icon: 'practice', under: [] },
  { id: 'quests', to: '/missoes', icon: 'goal', under: [] },
  { id: 'profile', to: '/perfil', icon: undefined, under: [] },
  { id: 'more', to: '/mais', icon: undefined, under: ['/cultura', '/configuracoes', '/fichas'] },
] as const

/**
 * The menu of who logged in: at the left on a computer, at the bottom on a
 * phone. Lessons, reviews and episodes go without it, to keep the mind on them.
 */
export function WithMenu({ children }: { children?: ReactNode }) {
  const { code, isSaving, t } = useCourse()
  const { data: me } = useMe()
  const { pathname } = useLocation()
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const due = today.data?.cards.filter((card) => !card.new).length ?? 0
  const quests = stats.data && today.data ? questsOf(stats.data, today.data.cards.length) : []
  const left = quests.filter((quest) => quest.done < quest.target).length
  const notes: Partial<Record<(typeof places)[number]['id'], { short: number; long: string }>> = {
    practice: due > 0 ? { short: due, long: t.toReview(due) } : undefined,
    quests: left > 0 ? { short: left, long: t.menu.questsLeft(left) } : undefined,
  }
  const profile = me && profileOf(me)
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
                    ) : id === 'profile' ? (
                      profile && <Avatar who={profile.avatar} color={profile.color} photo={profile.photo} size={1.875} />
                    ) : (
                      <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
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
