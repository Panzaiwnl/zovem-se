import { type InfiniteData, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchPost, type Post, type Thread } from '../api/feed'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { useTexts } from '../features/courses/CourseProvider'
import { threadKey, updatePost } from '../features/feed/cache'
import { Composer } from '../features/feed/Composer'
import { PostCard } from '../features/feed/PostCard'
import type { OnRemoved } from '../features/feed/PostMenu'
import { errorText } from '../i18n'
import styles from './FeedPage.module.css'

const isMissing = (error: unknown) => (error as { status?: number } | null)?.status === 404

/** One post with its replies, the oldest first. */
export function PostPage() {
  const { id = '' } = useParams()
  const t = useTexts()
  const client = useQueryClient()
  const navigate = useNavigate()

  const thread = useInfiniteQuery({
    queryKey: threadKey(id),
    queryFn: ({ pageParam }) => fetchPost(id, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next ?? undefined,
    retry: (failures, error) => !isMissing(error) && failures < 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const missing = isMissing(thread.error)
  const post = missing ? undefined : thread.data?.pages[0].post
  // A reply sent from here is added before the pages that come before it in time, so they are put in order.
  const replies = [...new Map(thread.data?.pages.flatMap((page) => page.replies).map((reply) => [reply.id, reply])).values()].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  )

  const leave: OnRemoved = (gone) => {
    // The page of a post that is gone must not be gone back to, and the feed takes the focus.
    if (post && gone(post)) navigate('/feed', { replace: true, state: { focusTitle: true } })
  }

  async function add(reply: Post) {
    // A page on its way may be from before the reply.
    await client.cancelQueries({ queryKey: threadKey(id) })
    client.setQueryData<InfiniteData<Thread, string | undefined>>(threadKey(id), (data) => {
      if (!data) return data
      const last = data.pages[data.pages.length - 1]
      return { ...data, pages: [...data.pages.slice(0, -1), { ...last, replies: [...last.replies, reply] }] }
    })
    // A resend may answer with a reply that is already there.
    if (post && !replies.some((other) => other.id === reply.id)) updatePost(client, id, { replies: post.replies + 1 })
  }

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <h1 tabIndex={-1}>{t.feed.postTitle}</h1>
        <Link to="/feed" className={styles.back}>
          <span aria-hidden="true">←</span> {t.feed.back}
        </Link>
        {thread.isPending && <p role="status">{t.loading}</p>}
        {missing && <p className={styles.empty}>{t.feed.gone}</p>}
        {thread.error && !missing && (
          <p role="alert" className={styles.error}>
            {errorText(t, thread.error)}
          </p>
        )}
        {thread.error && !missing && !thread.data && (
          <Button variant="quiet" onClick={() => thread.refetch()}>
            {t.retry}
          </Button>
        )}
        {post && <PostCard post={post} onRemoved={leave} />}
        {/* Reported or gone, there is nothing more to see. */}
        {post && !post.notice && (
          <>
            {replies.map((reply) => (
              <PostCard key={reply.id} post={reply} onRemoved={leave} />
            ))}
            {thread.hasNextPage && (
              <Button variant="quiet" disabled={thread.isFetchingNextPage} onClick={() => thread.fetchNextPage()}>
                {t.feed.more}
              </Button>
            )}
            {/* Nobody answers a post under review. */}
            {!post.hidden && <Composer key={id} replyTo={id} language={post.language} onSent={add} />}
          </>
        )}
      </main>
    </>
  )
}
