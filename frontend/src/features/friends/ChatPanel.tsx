import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, Fragment, type KeyboardEvent, memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { type Friend, friendPhotoOf } from '../../api/friends'
import { type Conversation, fetchMessages, markMessagesRead, type Message, sendMessage } from '../../api/messages'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import { ConfirmEmail } from '../auth/ConfirmEmail'
import { useMe } from '../auth/useAuth'
import { type CharacterId, characters } from '../characters/characters'
import { useCourse } from '../courses/CourseProvider'
import { Avatar } from '../profile/Avatar'
import { type AvatarColor, avatarColors } from '../profile/profile'
import { AskFirst } from './AskFirst'
import styles from './ChatPanel.module.css'
import { withLatest, withOlder, withSent } from './conversation'
import { useChatMessageSound } from './messageSound'
import { dayOf } from './when'

const pollMs = 4_000

/** A message on its way. The id makes it safe to send it again. */
interface Outgoing {
  body: string
  clientId: string
}

interface Props {
  id: string
  friend?: Friend
  onRemove?: (id: string) => void
  onBlock?: (id: string) => void
  busy?: boolean
}

/**
 * Direct chat panel used both full-screen on phones and side-by-side on desktop.
 * It is about one friend: give it the id as key, so that nothing goes on to the next chat.
 */
export function ChatPanel({ id, friend, onRemove, onBlock, busy }: Props) {
  const { code, t } = useCourse()
  const f = t.friends
  const client = useQueryClient()
  const { data: me } = useMe()
  const [draft, setDraft] = useState('')
  const [asking, setAsking] = useState<'remove' | 'block'>()
  const board = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  /** While the end of the chat is in view, new messages are followed. */
  const atEnd = useRef(true)
  /** How far from the end the reader was when older messages came. */
  const fromEnd = useRef<number>()
  const lastMarked = useRef<string>('')
  const unsent = useRef<Outgoing>()

  const key = ['account', 'messages', id]
  const chat = useQuery({
    queryKey: key,
    queryFn: async () => {
      const latest = await fetchMessages(id)
      return withLatest(client.getQueryData<Conversation>(key), latest)
    },
    enabled: Boolean(id),
    refetchInterval: pollMs,
    refetchIntervalInBackground: false,
  })
  const messages = chat.data?.messages
  // Other failures pass, and the next messages come by themselves.
  const over = chat.error instanceof ApiError && chat.error.status === 404

  useChatMessageSound(messages, id)

  const older = useMutation({
    mutationFn: (before: string) => fetchMessages(id, before),
    onSuccess: (page, before) => {
      if (board.current) fromEnd.current = board.current.scrollHeight - board.current.scrollTop
      client.setQueryData<Conversation>(key, (known) => known && withOlder(known, before, page))
    },
  })

  const markRead = useMutation({
    mutationFn: () => markMessagesRead(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ['account', 'friends'] }),
  })

  const send = useMutation({
    mutationFn: ({ body, clientId }: Outgoing) => sendMessage(id, body, clientId),
    onSuccess: (created) => {
      unsent.current = undefined
      client.setQueryData<Conversation>(key, (known) => withSent(known, created))
      void client.invalidateQueries({ queryKey: ['account', 'friends'] })
    },
    onError: (_error, message) => {
      unsent.current = message
      // It goes back to the field, before what was typed in the meantime.
      setDraft((typed) => (typed ? `${message.body}\n${typed}` : message.body))
    },
  })

  // Mark incoming unread messages as read whenever new ones arrive.
  useEffect(() => {
    if (!messages || !me) return
    const latestUnread = [...messages].reverse().find((m) => m.sender_id === id && m.read_at === null)
    if (!latestUnread || lastMarked.current === latestUnread.id) return
    lastMarked.current = latestUnread.id
    markRead.mutate()
  }, [messages, me, id, markRead])

  // Older messages go above without moving the ones being read.
  const first = messages?.[0]?.id
  useLayoutEffect(() => {
    if (!board.current || fromEnd.current === undefined) return
    board.current.scrollTop = board.current.scrollHeight - fromEnd.current
    fromEnd.current = undefined
  }, [first])

  // Keep the newest message in view, unless the reader went up.
  const last = messages?.at(-1)?.id
  useLayoutEffect(() => {
    if (board.current && atEnd.current) board.current.scrollTop = board.current.scrollHeight
  }, [last, send.isPending])

  function submit(event?: FormEvent) {
    event?.preventDefault()
    // The button took the focus, and phones close the keyboard without it.
    field.current?.focus()
    const body = draft.trim()
    if (!body || send.isPending || over) return
    const again = unsent.current?.body === body ? unsent.current.clientId : undefined
    atEnd.current = true
    setDraft('')
    send.mutate({ body, clientId: again ?? crypto.randomUUID() })
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  const who = friend && (Object.keys(characters) as CharacterId[]).find((c) => c === friend.avatar)
  const color = (friend && (Object.keys(avatarColors) as AvatarColor[]).find((c) => c === friend.avatar_color)) ?? 'green'
  const name = friend && (friend.display_name || `@${friend.username}`)

  return (
    <section className={styles.panel}>
      <header className={styles.top}>
        <Link to="/amigos" className={styles.back}>
          ← {t.menu.friends}
        </Link>
        {friend && (
          <div className={styles.peer}>
            <Avatar who={who} color={color} photo={friendPhotoOf(friend)} size={2.5} />
            <div>
              <h2>{name}</h2>
              {friend.username && <span>@{friend.username}</span>}
            </div>
          </div>
        )}
        {friend && !asking && (onRemove || onBlock) && (
          <div className={styles.peerActions}>
            {onRemove && (
              <Button variant="quiet" disabled={busy} onClick={() => setAsking('remove')}>
                {f.remove}
              </Button>
            )}
            {onBlock && (
              <Button variant="quiet" disabled={busy} onClick={() => setAsking('block')}>
                {f.block}
              </Button>
            )}
          </div>
        )}
        {friend && name && asking && (
          <AskFirst
            question={asking === 'remove' ? f.confirmRemove(name) : f.confirmBlock(name)}
            action={asking === 'remove' ? f.remove : f.block}
            busy={busy}
            onCancel={() => setAsking(undefined)}
            onConfirm={() => (asking === 'remove' ? onRemove : onBlock)?.(friend.id)}
          />
        )}
      </header>

      <div
        ref={board}
        className={styles.board}
        role="log"
        aria-live="polite"
        aria-label={f.messages}
        // For the keyboard to reach the older ones.
        tabIndex={0}
        onScroll={({ currentTarget: el }) => {
          atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
        }}
      >
        {chat.isPending && <p role="status">{t.loading}</p>}
        {messages?.length === 0 && !send.isPending && <p className={styles.empty}>{f.noMessages}</p>}
        {first && chat.data?.more && (
          <div className={styles.older}>
            <Button variant="quiet" disabled={older.isPending} onClick={() => older.mutate(first)}>
              {f.older}
            </Button>
            {older.error && (
              <p role="alert" className={styles.error}>
                {errorText(t, older.error)}
              </p>
            )}
          </div>
        )}
        {(first || send.isPending) && (
          <ol className={styles.list}>
            {messages && <Messages messages={messages} me={me?.id} language={code.split('-')[0]} />}
            {send.isPending && (
              <li className={styles.mine} aria-hidden="true">
                <p>{send.variables.body}</p>
                <span>…</span>
              </li>
            )}
          </ol>
        )}
      </div>

      <ConfirmEmail onDone={() => field.current?.focus()}>
        <form className={styles.composer} onSubmit={submit}>
          <textarea
            ref={field}
            value={draft}
            onChange={(event) => {
              if (send.error) send.reset()
              setDraft(event.target.value)
            }}
            onKeyDown={onKeyDown}
            placeholder={f.messagePlaceholder}
            aria-label={f.messagePlaceholder}
            maxLength={1000}
            rows={2}
            disabled={over}
          />
          <Button type="submit" disabled={send.isPending || !draft.trim() || over}>
            {f.send}
          </Button>
        </form>
      </ConfirmEmail>
      <p role="alert" className={styles.error}>
        {errorText(t, send.error ?? chat.error)}
      </p>
    </section>
  )
}

const dateOf = (message?: Message) => message && new Date(message.created_at).toDateString()

/** The messages, under the day they were sent. Kept apart so that typing does not draw them all again. */
const Messages = memo(function Messages({ messages, me, language }: { messages: Message[]; me?: string; language: string }) {
  const hour = new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit' })
  return messages.map((m, i) => (
    <Fragment key={m.id}>
      {dateOf(m) !== dateOf(messages[i - 1]) && <li className={styles.day}>{dayOf(m.created_at, language)}</li>}
      <li className={m.sender_id === me ? styles.mine : styles.theirs}>
        <p>{m.body}</p>
        <time dateTime={m.created_at}>{hour.format(new Date(m.created_at))}</time>
      </li>
    </Fragment>
  ))
})
