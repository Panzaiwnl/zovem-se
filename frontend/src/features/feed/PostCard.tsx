import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Post } from '../../api/feed'
import { Flag } from '../../components/Flag'
import { useMe } from '../auth/useAuth'
import { type CharacterId, characters } from '../characters/characters'
import { useCourse } from '../courses/CourseProvider'
import { whenOf } from '../friends/when'
import { Avatar } from '../profile/Avatar'
import { avatarColors, personPath } from '../profile/profile'
import { UsernameField } from '../profile/UsernameField'
import { askForName } from './Composer'
import { feedError } from './errors'
import styles from './PostCard.module.css'
import { type OnRemoved, PostMenu } from './PostMenu'
import { useLike } from './useLike'

/**
 * A post or a reply. It must come from a query under `feedKey`, where likes are
 * written. With `onOpen`, the replies are a button.
 */
export function PostCard({ post, onOpen, onRemoved }: { post: Post; onOpen?: (post: Post) => void; onRemoved?: OnRemoved }) {
  const { code, t } = useCourse()
  const { data: me } = useMe()
  const [revealed, setRevealed] = useState(false)
  const { toggle, error } = useLike(post)
  const { author } = post
  const name = author.display_name || `@${author.username}`
  const covered = post.swearing && !me?.settings.show_profanity && !revealed
  const nameRefused = (error as { code?: string } | null)?.code === 'username_required'
  const needsName = nameRefused && !me?.settings.username
  /** Whether the page has no form for the name, so the card shows one. */
  const [ownForm, setOwnForm] = useState(false)
  const text = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    // The cover that had the focus is gone.
    if (revealed) text.current?.focus()
  }, [revealed])

  useEffect(() => {
    if (!needsName) return
    const form = document.querySelector('[data-name-form]')
    if (form) form.dispatchEvent(new Event(askForName))
    else setOwnForm(true)
  }, [error])

  if (post.notice) {
    return (
      <article className={styles.post}>
        <Notice text={t.feed[post.notice]} />
      </article>
    )
  }

  return (
    <article className={styles.post}>
      <header className={styles.head}>
        {/* The name beside it is the same link. */}
        <Link to={personPath(author.username)} tabIndex={-1} aria-hidden="true">
          <Avatar
            who={author.avatar in characters ? (author.avatar as CharacterId) : undefined}
            color={author.avatar_color && author.avatar_color in avatarColors ? author.avatar_color : 'green'}
            size={2.75}
          />
        </Link>
        <div className={styles.who}>
          <p>
            <Link to={personPath(author.username)} className={styles.name}>
              <strong>{name}</strong> {author.display_name && <span>@{author.username}</span>}
            </Link>
          </p>
          <p className={styles.about}>
            <Flag language={post.language} />
            <span>{t.feed.topics[post.topic]}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.created_at}>{whenOf(post.created_at, code.split('-')[0])}</time>
          </p>
        </div>
        <PostMenu post={post} onRemoved={onRemoved} />
      </header>

      {post.hidden && <p className={styles.review}>{t.feed.underReview}</p>}
      {covered ? (
        <button type="button" className={styles.cover} onClick={() => setRevealed(true)}>
          {t.feed.covered}
        </button>
      ) : (
        <p ref={text} tabIndex={revealed ? -1 : undefined} className={styles.body} lang={post.language}>
          {post.body}
        </p>
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.action}
          aria-pressed={post.liked}
          aria-label={t.feed.likeLabel(t.feed.likes(post.likes))}
          disabled={post.hidden}
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill={post.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.4-8 11-8 11z" />
          </svg>
          {post.likes}
        </button>
        {onOpen ? (
          <button type="button" className={styles.action} aria-label={t.feed.replies(post.replies)} onClick={() => onOpen(post)}>
            <Bubble />
            {post.replies}
          </button>
        ) : (
          post.replies > 0 && (
            <span className={styles.action}>
              <Bubble />
              {t.feed.replies(post.replies)}
            </span>
          )
        )}
      </div>

      {error && (!nameRefused || needsName) && (
        <p role="alert" className={styles.error}>
          {needsName ? t.feed.needName : feedError(t, error)}
        </p>
      )}
      {needsName && ownForm && <UsernameField />}
    </article>
  )
}

/** In the place of a post just reported, or found to be gone. */
function Notice({ text: message }: { text: string }) {
  const text = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    // The question that had the focus is gone.
    if (document.activeElement === document.body) text.current?.focus()
  }, [])

  return (
    <p ref={text} tabIndex={-1} role="status">
      {message}
    </p>
  )
}

function Bubble() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.5 8 0 0 1-12.4 7.1L3 20l1.7-4.8A8 8 0 0 1 12.5 3.5a8.5 8 0 0 1 8.5 8z" />
    </svg>
  )
}
