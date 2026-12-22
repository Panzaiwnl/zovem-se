import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { acceptFeedTerms, type Post, sendPost, sendReply, type Topic, topics } from '../../api/feed'
import type { Me } from '../../api/me'
import { Button } from '../../components/Button'
import { useMe } from '../auth/useAuth'
import { useCourse } from '../courses/CourseProvider'
import { EmojiPicker } from '../emoji/EmojiPicker'
import { UsernameField } from '../profile/UsernameField'
import styles from './Composer.module.css'
import { feedError } from './errors'
import { FirstTime } from './FirstTime'
import { tabsFor } from './languages'
import { Rules } from './Rules'

const maxLetters = 280

/** Sent to the form of the name, to open the composer at it. */
export const askForName = 'ask-for-name'

interface Props {
  /** The post that gets the reply. Without it, a new post is written. */
  replyTo?: string
  /** The language offered for a new post, or the one of the post replied to. */
  language: string
  onSent: (post: Post) => void
}

export function Composer({ replyTo, language, onSent }: Props) {
  const { code, t } = useCourse()
  const { data: me } = useMe()
  const client = useQueryClient()
  const [body, setBody] = useState('')
  const [chosen, setChosen] = useState<string>()
  // Opening another tab offers its language again.
  const [offered, setOffered] = useState(language)
  if (offered !== language) {
    setOffered(language)
    setChosen(undefined)
  }
  const section = useRef<HTMLElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  /** Where the next emoji goes: the place the field was left at. */
  const caret = useRef({ start: 0, end: 0 })
  const [topic, setTopic] = useState<Topic>('chat')
  const [swearing, setSwearing] = useState(false)
  // The last draft sent without success. Sending it again unchanged keeps its id, so it is not posted twice.
  const tried = useRef<{ content: string; id: string }>()
  const [asking, setAsking] = useState(false)
  /** Whether the field is in use. Until then only one line of it shows. */
  const [open, setOpen] = useState(false)
  /** Counts the times the name was asked for. Back to zero once the composer is left. */
  const [nameAsked, setNameAsked] = useState(0)
  const nameForm = useRef<HTMLDivElement>(null)

  const send = useMutation({
    mutationFn: async (accept: boolean) => {
      if (accept) {
        await acceptFeedTerms()
        client.setQueryData<Me | null>(['me'], (old) => old && { ...old, settings: { ...old.settings, feed_accepted: true } })
      }
      const reply = { body, swearing }
      const post = { ...reply, language: chosen ?? language, topic }
      const content = JSON.stringify(replyTo ? reply : post)
      if (tried.current?.content !== content) tried.current = { content, id: crypto.randomUUID() }
      const client_id = tried.current.id
      return replyTo ? sendReply(replyTo, { ...reply, client_id }) : sendPost({ ...post, client_id })
    },
    onSuccess: (post) => {
      setBody('')
      caret.current = { start: 0, end: 0 }
      setSwearing(false)
      tried.current = undefined
      returnFocus()
      onSent(post)
    },
    onError: (error) => {
      if ((error as { code?: string }).code === 'feed_terms_required') setAsking(true)
    },
  })

  /** The button that was pressed was disabled or removed. Whoever moved elsewhere stays there. */
  function returnFocus() {
    if (document.activeElement === document.body || section.current?.contains(document.activeElement)) field.current?.focus()
  }

  function keepCaret() {
    if (field.current) caret.current = { start: field.current.selectionStart, end: field.current.selectionEnd }
  }

  /** The field does not get the focus: on a phone, that would open the keyboard over the emoji. */
  function insert(emoji: string) {
    if (document.activeElement === field.current) keepCaret()
    const { start, end } = caret.current
    caret.current = { start: start + emoji.length, end: start + emoji.length }
    send.reset()
    setBody(body.slice(0, start) + emoji + body.slice(end))
  }

  const letters = [...body].length
  const hasName = !!me?.settings.username
  const ready = hasName && body.trim() !== '' && letters <= maxLetters && !send.isPending
  const error = (send.error as { code?: string } | null)?.code === 'feed_terms_required' ? null : send.error
  const label = replyTo ? t.feed.replyLabel : t.feed.postLabel
  const expanded = open || nameAsked > 0 || body !== '' || asking || !!error

  // Closes only after a tap elsewhere has landed, so nothing moves under the finger. Losing
  // the focus is not enough: a button that gets disabled or removed loses it too.
  useEffect(() => {
    if (!open && !nameAsked) return
    function close() {
      setOpen(false)
      setNameAsked(0)
    }
    const onClick = (event: MouseEvent) => {
      // The path is kept even if what was touched is already gone.
      if (!event.composedPath().includes(section.current!)) close()
    }
    const onTab = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !section.current?.contains(document.activeElement)) close()
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keyup', onTab)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keyup', onTab)
    }
  }, [open, nameAsked])

  useEffect(() => {
    const form = nameForm.current
    const ask = () => setNameAsked((times) => times + 1)
    form?.addEventListener(askForName, ask)
    return () => form?.removeEventListener(askForName, ask)
  }, [hasName])

  useEffect(() => {
    if (nameAsked) nameForm.current?.querySelector('input')?.focus()
  }, [nameAsked])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    if (me?.settings.feed_accepted) send.mutate(false)
    else setAsking(true)
  }

  return (
    <section ref={section} className={styles.composer} data-open={expanded || undefined} onFocus={() => setOpen(true)}>
      <form className={styles.form} onSubmit={submit}>
        <textarea
          ref={field}
          aria-label={label}
          placeholder={replyTo ? t.feed.replyPlaceholder : t.feed.placeholder}
          // Empty, the field only shows the placeholder, in the language of the interface.
          lang={body ? (chosen ?? language) : undefined}
          rows={expanded ? 3 : 1}
          value={body}
          readOnly={send.isPending}
          onBlur={keepCaret}
          // Emoji put in meanwhile moved it.
          onFocus={(event) => event.target.setSelectionRange(caret.current.start, caret.current.end)}
          onChange={(event) => {
            send.reset()
            setBody(event.target.value)
          }}
        />
        <div className={styles.more} hidden={!expanded}>
          <div className={styles.tools}>
            <EmojiPicker disabled={send.isPending} onPick={insert} />
            <p className={styles.count} data-over={letters > maxLetters || undefined}>
              {letters}/{maxLetters}
            </p>
          </div>
          <div className={styles.options}>
            {!replyTo && (
              <>
                <select aria-label={t.feed.languageLabel} value={chosen ?? language} onChange={(event) => setChosen(event.target.value)}>
                  {tabsFor(code).map((option) => (
                    <option key={option} value={option}>
                      {t.feed.languages[option]}
                    </option>
                  ))}
                </select>
                <select aria-label={t.feed.topicLabel} value={topic} onChange={(event) => setTopic(event.target.value as Topic)}>
                  {topics.map((option) => (
                    <option key={option} value={option}>
                      {t.feed.topics[option]}
                    </option>
                  ))}
                </select>
              </>
            )}
            <label>
              <input type="checkbox" checked={swearing} onChange={(event) => setSwearing(event.target.checked)} />
              {t.feed.swearing}
            </label>
            {!asking && (
              <Button type="submit" className={styles.send} disabled={!ready}>
                {replyTo ? t.feed.reply : t.feed.publish}
              </Button>
            )}
          </div>
        </div>
      </form>

      <div className={styles.more} hidden={!expanded}>
        {asking && (
          <FirstTime
            disabled={!ready}
            onCancel={() => {
              send.reset()
              setAsking(false)
              field.current?.focus()
            }}
            onConfirm={() => {
              setAsking(false)
              field.current?.focus()
              send.mutate(true)
            }}
          />
        )}
        {!hasName && (
          // A like without a name leads here.
          <div ref={nameForm} data-name-form="">
            <p>{t.feed.needName}</p>
            <UsernameField />
          </div>
        )}
        <p role="alert" className={styles.error}>
          {feedError(t, error)}
        </p>
        <Rules />
      </div>
    </section>
  )
}
