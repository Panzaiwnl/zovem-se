import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useId, useRef, useState } from 'react'
import { deletePost, type Post, type ReportReason, reportPost, reportReasons } from '../../api/feed'
import { blockFriend } from '../../api/friends'
import { useDismiss } from '../../components/useDismiss'
import { useTexts } from '../courses/CourseProvider'
import { AskFirst } from '../friends/AskFirst'
import { profileKey } from '../profile/profile'
import { feedKey, removePosts, updatePost } from './cache'
import { feedError } from './errors'
import styles from './PostMenu.module.css'

type Action = 'delete' | 'report' | 'block'

/** Told which posts are about to leave the screen, after a delete or a block. */
export type OnRemoved = (gone: (post: Post) => boolean) => void

/** The "..." of a post: delete for one's own, report and block for the others. It goes in the header of the card. */
export function PostMenu({ post, onRemoved }: { post: Post; onRemoved?: OnRemoved }) {
  const id = useId()
  const t = useTexts()
  const client = useQueryClient()
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState<Action>()
  const [reason, setReason] = useState<ReportReason>()
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useDismiss(open, () => setOpen(false), wrap, trigger)

  const { author } = post
  const actions: Action[] = post.mine ? ['delete'] : ['report', 'block']
  const labels = { delete: t.feed.delete, report: t.feed.report, block: t.friends.block }

  const act = useMutation({
    mutationFn: (action: Action) => {
      if (action === 'delete') return deletePost(post.id)
      if (action === 'block') return blockFriend(author.id)
      return reportPost(post.id, reason!)
    },
    onError: async (error, action) => {
      // Deleting or reporting what is not there: it leaves the screen all the same.
      if (action !== 'block' && (error as { code?: string }).code === 'not_found') await replace('gone')
    },
    onSuccess: async (_, action) => {
      if (action === 'report') return replace('reportThanks')
      const gone = (other: Post) => (action === 'block' ? other.author.id === author.id : other.id === post.id)
      // The card is about to leave, so the focus goes to the title of the page.
      const title = wrap.current?.closest('main')?.querySelector('h1')
      // A page on its way may still bring it.
      await client.cancelQueries({ queryKey: feedKey })
      removePosts(client, gone)
      title?.focus()
      onRemoved?.(gone)
      void client.invalidateQueries({ queryKey: feedKey })
      if (action === 'block') {
        void client.invalidateQueries({ queryKey: ['account', 'friends'] })
        void client.invalidateQueries({ queryKey: profileKey(author.username) })
      }
    },
  })

  /** Puts a notice where the post was. A page on its way would bring the post back. */
  async function replace(notice: 'reportThanks' | 'gone') {
    await client.cancelQueries({ queryKey: feedKey })
    updatePost(client, post.id, { notice })
  }

  function ask(action: Action) {
    act.reset()
    setReason(undefined)
    setOpen(false)
    setAsking(action)
  }

  function cancel() {
    setAsking(undefined)
    trigger.current?.focus()
  }

  return (
    <>
      <div ref={wrap} className={styles.wrap}>
        <button
          ref={trigger}
          type="button"
          className={styles.trigger}
          aria-expanded={open}
          aria-controls={id}
          aria-label={t.feed.options}
          onClick={() => setOpen((now) => !now)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
          </svg>
        </button>
        <div id={id} role="group" aria-label={t.feed.options} className={styles.popover} hidden={!open}>
          {actions.map((action) => (
            <button key={action} type="button" disabled={act.isPending} onClick={() => ask(action)}>
              {labels[action]}
            </button>
          ))}
        </div>
      </div>

      {asking && (
        <div className={styles.panel}>
          <AskFirst
            key={asking}
            question={
              asking === 'delete'
                ? t.feed.askDelete
                : asking === 'report'
                  ? t.feed.reportWhy
                  : t.feed.askBlock(author.display_name || `@${author.username}`)
            }
            action={labels[asking]}
            busy={asking === 'report' && !reason}
            pending={act.isPending}
            onCancel={cancel}
            onConfirm={() => act.mutate(asking)}
          >
            {asking === 'report' &&
              reportReasons.map((option) => (
                <label key={option} className={styles.choice}>
                  <input type="radio" name={`${id}-reason`} checked={reason === option} onChange={() => setReason(option)} />
                  {t.feed.reasons[option]}
                </label>
              ))}
          </AskFirst>
          <p role="alert" className={styles.error}>
            {feedError(t, act.error)}
          </p>
        </div>
      )}
    </>
  )
}
