import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchFriends, friendPhotoOf } from '../api/friends'
import { fetchMessages, markMessagesRead, type Message, sendMessage } from '../api/messages'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { useMe } from '../features/auth/useAuth'
import { type CharacterId, characters } from '../features/characters/characters'
import { useCourse } from '../features/courses/CourseProvider'
import { Avatar } from '../features/profile/Avatar'
import { type AvatarColor, avatarColors } from '../features/profile/profile'
import { errorText } from '../i18n'
import styles from './ChatPage.module.css'

const pollMs = 4_000

/** Direct chat between accepted friends, updated by smart polling while open. */
export function ChatPage() {
  const { id = '' } = useParams()
  const { code, t } = useCourse()
  const f = t.friends
  const client = useQueryClient()
  const { data: me } = useMe()
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const lastMarked = useRef<string>('')

  const friends = useQuery({ queryKey: ['account', 'friends'], queryFn: fetchFriends })
  const friend = friends.data?.friends.find((person) => person.id === id)

  const messages = useQuery({
    queryKey: ['account', 'messages', id],
    queryFn: () => fetchMessages(id),
    enabled: Boolean(id),
    refetchInterval: pollMs,
    refetchIntervalInBackground: false,
  })

  const markRead = useMutation({
    mutationFn: () => markMessagesRead(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ['account', 'friends'] }),
  })

  const send = useMutation({
    mutationFn: ({ body, clientId }: { body: string; clientId: string }) => sendMessage(id, body, clientId),
    onSuccess: (created) => {
      setDraft('')
      client.setQueryData<Message[]>(['account', 'messages', id], (old) => {
        if (!old) return [created]
        return old.some((m) => m.id === created.id) ? old : [...old, created]
      })
    },
  })

  // Mark incoming unread messages as read whenever new ones arrive.
  useEffect(() => {
    const list = messages.data
    if (!list || !me) return
    const latestUnread = [...list].reverse().find((m) => m.sender_id === id && m.read_at === null)
    if (!latestUnread || lastMarked.current === latestUnread.id) return
    lastMarked.current = latestUnread.id
    markRead.mutate()
  }, [messages.data, me, id, markRead])

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' })
  }, [messages.data?.length])

  const timeFormat = new Intl.DateTimeFormat(code.split('-')[0], { hour: '2-digit', minute: '2-digit' })

  function submit(event?: FormEvent) {
    event?.preventDefault()
    const body = draft.trim()
    if (!body || send.isPending) return
    send.mutate({ body, clientId: crypto.randomUUID() })
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  const who = friend && (Object.keys(characters) as CharacterId[]).find((c) => c === friend.avatar)
  const color = (friend && (Object.keys(avatarColors) as AvatarColor[]).find((c) => c === friend.avatar_color)) ?? 'green'

  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <div className={styles.top}>
          <Link to="/amigos" className={styles.back}>
            ← {t.menu.friends}
          </Link>
          {friend && (
            <div className={styles.peer}>
              <Avatar who={who} color={color} photo={friendPhotoOf(friend)} size={2.5} />
              <div>
                <h1>{friend.display_name || `@${friend.username}`}</h1>
                {friend.username && <span>@{friend.username}</span>}
              </div>
            </div>
          )}
        </div>

        <section className={styles.board} aria-live="polite">
          {messages.isPending && <p role="status">{t.loading}</p>}
          {messages.error && <p role="alert" className={styles.error}>{errorText(t, messages.error)}</p>}
          {messages.data && messages.data.length === 0 && <p className={styles.empty}>{f.noMessages}</p>}
          {messages.data && messages.data.length > 0 && (
            <ol className={styles.list}>
              {messages.data.map((m) => {
                const mine = m.sender_id === me?.id
                return (
                  <li key={m.id} className={mine ? styles.mine : styles.theirs}>
                    <p>{m.body}</p>
                    <time dateTime={m.created_at}>{timeFormat.format(new Date(m.created_at))}</time>
                  </li>
                )
              })}
            </ol>
          )}
          <div ref={endRef} />
        </section>

        <form className={styles.composer} onSubmit={submit}>
          <textarea
            value={draft}
            onChange={(event) => {
              send.reset()
              setDraft(event.target.value)
            }}
            onKeyDown={onKeyDown}
            placeholder={f.messagePlaceholder}
            aria-label={f.messagePlaceholder}
            maxLength={1000}
            rows={2}
            disabled={send.isPending || Boolean(messages.error)}
          />
          <Button type="submit" disabled={send.isPending || !draft.trim() || Boolean(messages.error)}>
            {f.send}
          </Button>
        </form>
        <p role="alert" className={styles.error}>
          {errorText(t, send.error)}
        </p>
      </main>
    </>
  )
}
