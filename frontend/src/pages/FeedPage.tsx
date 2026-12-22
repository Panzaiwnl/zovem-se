import { type InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { fetchFeed, fetchNewCount, type Post, type Posts } from '../api/feed'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { Flag } from '../components/Flag'
import { useCourse } from '../features/courses/CourseProvider'
import { feedKey, listKey } from '../features/feed/cache'
import { Composer } from '../features/feed/Composer'
import { tabsFor } from '../features/feed/languages'
import { PostCard } from '../features/feed/PostCard'
import { errorText } from '../i18n'
import styles from './FeedPage.module.css'

type Pages = InfiniteData<Posts, string | undefined>

/** What everyone posts, newest first: all of it or one language. */
export function FeedPage() {
  const { code, t } = useCourse()
  const client = useQueryClient()
  const navigate = useNavigate()
  const { state } = useLocation()
  const title = useRef<HTMLHeadingElement>(null)
  const [params] = useSearchParams()
  const tabs = tabsFor(code)
  const language = tabs.find((tab) => tab === params.get('lingua'))
  const tab = language ?? 'all'
  /** The tab that got the last post, when it is not the open one. */
  const [sentTo, setSentTo] = useState<string>()

  const list = useInfiniteQuery({
    queryKey: listKey(tab),
    queryFn: ({ pageParam }) => fetchFeed(language, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next ?? undefined,
    // The list must not move by itself while it is being read.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const posts = list.data?.pages.flatMap((page) => page.posts)
  const newest = list.data?.pages[0].newest

  const newKey = [...feedKey, 'new', tab, newest]
  const fresh = useQuery({
    queryKey: newKey,
    // An empty list has nowhere to count from, so the first page is asked again.
    queryFn: async () =>
      newest ? (await fetchNewCount(language, newest)).count : (await fetchFeed(language)).posts.filter((post) => !post.mine).length,
    enabled: newest !== undefined,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  })

  const main = useRef<HTMLElement>(null)
  /** Counts the posts sent from here. */
  const sent = useRef(0)
  /** The post that gets the focus once it is on the screen. */
  const focusOn = useRef<string>()

  // Starts over from the first page, which only takes the place of what is shown once it has arrived.
  const refresh = useMutation({
    mutationFn: async (open: { language: string | undefined; tab: string; countKey: typeof newKey }) => {
      const before = sent.current
      const first = await fetchFeed(open.language)
      // This page may be from before a post just sent: leave the list and the banner as they are.
      if (sent.current !== before) return
      await client.cancelQueries({ queryKey: listKey(open.tab) })
      focusOn.current = first.posts[0]?.id
      client.setQueryData<Pages>(listKey(open.tab), { pages: [first], pageParams: [undefined] })
      client.setQueryData(open.countKey, 0)
    },
  })

  // Coming from the page of a post just removed, where the focus was lost with it.
  useEffect(() => {
    if ((state as { focusTitle?: boolean } | null)?.focusTitle) title.current?.focus()
  }, [])

  // The banner that had the focus is gone.
  useEffect(() => {
    if (!focusOn.current || posts?.[0]?.id !== focusOn.current) return
    focusOn.current = undefined
    const article = main.current?.querySelector('article')
    article?.setAttribute('tabindex', '-1')
    article?.focus()
  })

  /** What was said about the open tab does not go to the next one. */
  function leaveTab() {
    setSentTo(undefined)
    refresh.reset()
  }

  async function show(post: Post) {
    sent.current++
    setSentTo(language && language !== post.language ? post.language : undefined)
    for (const key of [listKey('all'), listKey(post.language)]) {
      // A page on its way may be from before the post.
      await client.cancelQueries({ queryKey: key })
      if (!client.getQueryData(key)) {
        await client.invalidateQueries({ queryKey: key })
        continue
      }
      client.setQueryData<Pages>(key, (data) => {
        if (!data) return data
        const [first, ...rest] = data.pages
        // A resend may answer with a post that is already there.
        const others = first.posts.filter((other) => other.id !== post.id)
        return { ...data, pages: [{ ...first, posts: [post, ...others] }, ...rest] }
      })
    }
  }

  return (
    <>
      <AccountHeader />
      <main ref={main} className={styles.main}>
        <h1 ref={title} tabIndex={-1}>{t.menu.feed}</h1>
        <nav aria-label={t.feed.tabs} className={styles.tabs}>
          <Link to="/feed" aria-current={language ? undefined : 'page'} onClick={leaveTab}>
            {t.feed.all}
          </Link>
          {tabs.map((option) => (
            <Link key={option} to={`/feed?lingua=${option}`} aria-current={option === language ? 'page' : undefined} onClick={leaveTab}>
              <Flag language={option} />
              {t.feed.languages[option]}
            </Link>
          ))}
        </nav>

        <Composer language={language ?? tabs[0]} onSent={show} />
        <p role="status" className={styles.status}>
          {sentTo && t.feed.sentTo(t.feed.languages[sentTo])}
        </p>

        {/* Always there, so that screen readers hear the button arrive. */}
        <div role="status" className={styles.fresh}>
          {!!fresh.data && (
            <Button variant="quiet" onClick={() => refresh.isPending || refresh.mutate({ language, tab, countKey: newKey })}>
              <span aria-hidden="true">↑</span> {t.feed.newPosts(fresh.data)}
            </Button>
          )}
        </div>
        {list.isPending && <p role="status">{t.loading}</p>}
        {(list.error || refresh.error) && (
          <p role="alert" className={styles.error}>
            {errorText(t, list.error ?? refresh.error)}
          </p>
        )}
        {list.error && !posts && (
          <Button variant="quiet" onClick={() => list.refetch()}>
            {t.retry}
          </Button>
        )}
        {posts?.length === 0 && <p className={styles.empty}>{t.feed.empty}</p>}
        {posts?.map((post) => <PostCard key={post.id} post={post} onOpen={() => navigate(`/feed/${post.id}`)} />)}
        {list.hasNextPage && (
          <Button variant="quiet" disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>
            {t.feed.more}
          </Button>
        )}
      </main>
    </>
  )
}
