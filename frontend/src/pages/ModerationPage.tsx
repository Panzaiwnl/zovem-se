import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { reportReasons } from '../api/feed'
import { type Case, type Decision, decide } from '../api/moderation'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { Flag } from '../components/Flag'
import { useMe } from '../features/auth/useAuth'
import { useCourse } from '../features/courses/CourseProvider'
import { feedKey } from '../features/feed/cache'
import { AskFirst } from '../features/friends/AskFirst'
import { whenOf } from '../features/friends/when'
import { casesKey, useCases } from '../features/moderation/useCases'
import { errorText } from '../i18n'
import feedStyles from './FeedPage.module.css'
import styles from './ModerationPage.module.css'

type Action = 'keep' | 'remove' | 'suspend'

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
        {list.data?.cases.length === 0 && <p className={feedStyles.empty}>{t.moderation.empty}</p>}
        {list.data?.cases.map((one) => <CaseCard key={one.post.id} one={one} onGone={setGone} />)}
      </main>
    </>
  )
}

function CaseCard({ one, onGone }: { one: Case; onGone: (gone: boolean) => void }) {
  const id = useId()
  const { code, t } = useCourse()
  const m = t.moderation
  const client = useQueryClient()
  const [asking, setAsking] = useState<Action>()
  /** The question just cancelled, whose button gets the focus back. */
  const [cancelled, setCancelled] = useState<Action>()
  const [length, setLength] = useState<Decision['suspend']>()
  const card = useRef<HTMLElement>(null)
  const { post } = one
  const { author } = post

  const focusTitle = () => card.current?.closest('main')?.querySelector('h1')?.focus()

  const send = useMutation({
    mutationFn: (decision: Decision) => decide(post.id, decision),
    onMutate: () => onGone(false),
    onError: (error) => {
      if ((error as { code?: string }).code !== 'not_found') return
      focusTitle()
      onGone(true)
      void client.invalidateQueries({ queryKey: casesKey })
    },
    onSuccess: () => {
      focusTitle()
      client.setQueryData<{ cases: Case[] }>(casesKey, (data) => data && { cases: data.cases.filter((other) => other.post.id !== post.id) })
      void client.invalidateQueries({ queryKey: casesKey })
      void client.invalidateQueries({ queryKey: feedKey })
    },
  })

  const questions = {
    keep: { button: m.keep, question: m.askKeep, confirm: m.confirmKeep },
    remove: { button: m.remove, question: m.askRemove, confirm: m.remove },
    suspend: { button: m.suspend, question: m.askSuspend(author.username), confirm: m.confirmSuspend },
  }

  return (
    <article ref={card} className={styles.case}>
      <header>
        <p>
          <strong>{author.display_name || `@${author.username}`}</strong> {author.display_name && <span>@{author.username}</span>}
        </p>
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

      <ul className={styles.reasons}>
        {reportReasons
          .filter((reason) => one.reasons[reason] > 0)
          .map((reason) => (
            <li key={reason}>
              {t.feed.reasons[reason]}: {one.reasons[reason]}
            </li>
          ))}
      </ul>
      {one.status === 'hidden' && <p className={styles.tag}>{m.hidden}</p>}
      {one.suspended && <p className={styles.tag}>{m.suspended}</p>}

      {asking ? (
        <AskFirst
          question={questions[asking].question}
          action={questions[asking].confirm}
          busy={asking === 'suspend' && !length}
          pending={send.isPending}
          onCancel={() => {
            send.reset()
            setCancelled(asking)
            setAsking(undefined)
          }}
          onConfirm={() => send.mutate(asking === 'suspend' ? { action: 'remove', suspend: length } : { action: asking })}
        >
          {asking === 'suspend' &&
            (['week', 'forever'] as const).map((option) => (
              <label key={option} className={styles.choice}>
                <input type="radio" name={`${id}-length`} checked={length === option} onChange={() => setLength(option)} />
                {m.lengths[option]}
              </label>
            ))}
        </AskFirst>
      ) : (
        <div className={styles.actions}>
          {(['keep', 'remove', 'suspend'] as const).map((action) => (
            <Button
              key={action}
              variant="quiet"
              autoFocus={cancelled === action}
              onClick={() => {
                setLength(undefined)
                setAsking(action)
              }}
            >
              {questions[action].button}
            </Button>
          ))}
        </div>
      )}
      <p role="alert" className={feedStyles.error}>
        {(send.error as { code?: string } | null)?.code !== 'not_found' && errorText(t, send.error)}
      </p>
    </article>
  )
}
