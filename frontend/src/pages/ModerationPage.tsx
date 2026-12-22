import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { type ReportReason, reportReasons } from '../api/feed'
import { type Case, decide, decideProfile, type ProfileCase } from '../api/moderation'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { Flag } from '../components/Flag'
import { useMe } from '../features/auth/useAuth'
import { useCourse } from '../features/courses/CourseProvider'
import { feedKey } from '../features/feed/cache'
import { whenOf } from '../features/friends/when'
import { Decide } from '../features/moderation/Decide'
import { useCases } from '../features/moderation/useCases'
import { profileKey } from '../features/profile/profile'
import { errorText } from '../i18n'
import feedStyles from './FeedPage.module.css'
import styles from './ModerationPage.module.css'

/** What was reported, for the moderator to decide. */
export function ModerationPage() {
  const { t } = useCourse()
  const { data: me } = useMe()
  const list = useCases()
  /** A decision found its case already gone. Its card leaves, so the page says it. */
  const [gone, setGone] = useState(false)

  if (!me?.moderator) return <Navigate to="/" replace />

  return (
    <>
      <AccountHeader />
      <main className={feedStyles.main}>
        <h1 tabIndex={-1}>{t.moderation.title}</h1>
        <p role="alert" className={feedStyles.error}>
          {gone && t.feed.gone}
        </p>
        {list.isPending && <p role="status">{t.loading}</p>}
        {list.error && (
          <>
            <p role="alert" className={feedStyles.error}>
              {errorText(t, list.error)}
            </p>
            <Button variant="quiet" onClick={() => list.refetch()}>
              {t.retry}
            </Button>
          </>
        )}
        {list.data && list.data.cases.length + list.data.profiles.length === 0 && <p className={feedStyles.empty}>{t.moderation.empty}</p>}
        {list.data?.profiles.map((one) => <ProfileCard key={one.id} one={one} onGone={setGone} />)}
        {list.data?.cases.map((one) => <CaseCard key={one.post.id} one={one} onGone={setGone} />)}
      </main>
    </>
  )
}

const Who = ({ of }: { of: { username: string; display_name: string } }) => (
  <p>
    <strong>{of.display_name || `@${of.username}`}</strong> {of.display_name && <span>@{of.username}</span>}
  </p>
)

function Reasons({ reasons }: { reasons: Record<ReportReason, number> }) {
  const { t } = useCourse()
  return (
    <ul className={styles.reasons}>
      {reportReasons
        .filter((reason) => reasons[reason] > 0)
        .map((reason) => (
          <li key={reason}>
            {t.feed.reasons[reason]}: {reasons[reason]}
          </li>
        ))}
    </ul>
  )
}

function CaseCard({ one, onGone }: { one: Case; onGone: (gone: boolean) => void }) {
  const { code, t } = useCourse()
  const m = t.moderation
  const client = useQueryClient()
  const card = useRef<HTMLElement>(null)
  const { post } = one

  return (
    <article ref={card} className={styles.case}>
      <header>
        <Who of={post.author} />
        <p className={styles.about}>
          <Flag language={post.language} />
          <span>{t.feed.languages[post.language]}</span>
          <span aria-hidden="true">·</span>
          <span>{t.feed.topics[post.topic]}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.created_at}>{whenOf(post.created_at, code.split('-')[0])}</time>
        </p>
      </header>

      <p className={styles.body} lang={post.language}>
        {post.body}
      </p>

      <Reasons reasons={one.reasons} />
      {one.status === 'hidden' && <p className={styles.tag}>{m.hidden}</p>}
      {one.suspended && <p className={styles.tag}>{m.suspended}</p>}

      <Decide
        card={card}
        onGone={onGone}
        questions={{
          keep: { button: m.keep, question: m.askKeep, confirm: m.confirmKeep },
          remove: { button: m.remove, question: m.askRemove, confirm: m.remove },
          suspend: { button: m.suspend, question: m.askSuspend(post.author.username), confirm: m.confirmSuspend },
        }}
        decide={(decision) => decide(post.id, decision)}
        without={(list) => ({ ...list, cases: list.cases.filter((other) => other.post.id !== post.id) })}
        onDone={() => void client.invalidateQueries({ queryKey: feedKey })}
      />
    </article>
  )
}

function ProfileCard({ one, onGone }: { one: ProfileCase; onGone: (gone: boolean) => void }) {
  const { t } = useCourse()
  const m = t.moderation
  const client = useQueryClient()
  const card = useRef<HTMLElement>(null)

  return (
    <article ref={card} className={styles.case}>
      <header>
        <Who of={one} />
        <p className={styles.about}>{m.profile.kind}</p>
      </header>

      <p className={styles.body}>{one.bio || m.profile.noBio}</p>

      <Reasons reasons={one.reasons} />
      {one.suspended && <p className={styles.tag}>{m.suspended}</p>}

      <Decide
        card={card}
        onGone={onGone}
        questions={{
          keep: { button: m.keep, question: m.profile.askKeep, confirm: m.keep },
          remove: { button: m.profile.erase, question: m.profile.askErase, confirm: m.profile.erase },
          suspend: { button: m.suspend, question: m.profile.askSuspend(one.username), confirm: m.profile.confirmSuspend },
        }}
        decide={(decision) => decideProfile(one.id, decision)}
        without={(list) => ({ ...list, profiles: list.profiles.filter((other) => other.id !== one.id) })}
        onDone={() => void client.invalidateQueries({ queryKey: profileKey(one.username) })}
      />
    </article>
  )
}
