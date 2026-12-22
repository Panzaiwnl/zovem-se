import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  acceptFriend,
  blockFriend,
  fetchFriends,
  type Friend,
  friendPhotoOf,
  removeFriend,
  sendFriendRequest,
} from '../api/friends'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { ConfirmEmail } from '../features/auth/ConfirmEmail'
import { useMe } from '../features/auth/useAuth'
import { type CharacterId, characters } from '../features/characters/characters'
import { useCourse } from '../features/courses/CourseProvider'
import { AskFirst } from '../features/friends/AskFirst'
import { ChatPanel } from '../features/friends/ChatPanel'
import { whenOf } from '../features/friends/when'
import { Avatar } from '../features/profile/Avatar'
import { type AvatarColor, avatarColors } from '../features/profile/profile'
import { UsernameField } from '../features/profile/UsernameField'
import { errorText } from '../i18n'
import styles from './FriendsPage.module.css'
import cardStyles from './ProgressPage.module.css'

const friendsKey = ['account', 'friends']

function avatarOf(friend: Friend): { who?: CharacterId; color: AvatarColor; photo?: string } {
  const who = (Object.keys(characters) as CharacterId[]).find((c) => c === friend.avatar)
  const color = (Object.keys(avatarColors) as AvatarColor[]).find((c) => c === friend.avatar_color) ?? 'green'
  return { who, color, photo: friendPhotoOf(friend) }
}

/** Friends, requests and direct chat — split-view on desktop, full-screen chat on phones. */
export function FriendsPage() {
  const { id: activeId } = useParams()
  const navigate = useNavigate()
  const inputId = useId()
  const addField = useRef<HTMLInputElement>(null)
  const { code, t } = useCourse()
  const f = t.friends
  const client = useQueryClient()
  const { data: me } = useMe()
  const [target, setTarget] = useState('')
  const [sentNotice, setSentNotice] = useState('')
  const [adding, setAdding] = useState(false)
  /** Who may be blocked, while the question is open. */
  const [blocking, setBlocking] = useState<string>()

  const list = useQuery({ queryKey: friendsKey, queryFn: fetchFriends })

  const invalidate = () => client.invalidateQueries({ queryKey: friendsKey })

  const send = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: (res) => {
      setTarget('')
      setSentNotice(res.status === 'accepted' ? f.nowFriends : f.requestSent)
      return invalidate()
    },
  })
  const accept = useMutation({ mutationFn: acceptFriend, onSuccess: invalidate })
  const remove = useMutation({
    mutationFn: removeFriend,
    onSuccess: (_data, removedId) => {
      if (removedId === activeId) navigate('/amigos')
      return invalidate()
    },
  })
  const block = useMutation({
    mutationFn: blockFriend,
    onSuccess: (_data, blockedId) => {
      if (blockedId === activeId) navigate('/amigos')
      return invalidate()
    },
  })

  const busy = accept.isPending || remove.isPending || block.isPending
  const actionError = accept.error ?? remove.error ?? block.error

  const friends = list.data?.friends ?? []
  const incoming = list.data?.incoming ?? []
  const outgoing = list.data?.outgoing ?? []
  const blocked = list.data?.blocked ?? []
  const activeFriend = activeId ? friends.find((person) => person.id === activeId) : undefined
  const showAddForm = adding || (list.data !== undefined && friends.length === 0)

  function submitAdd(event: FormEvent) {
    event.preventDefault()
    const clean = target.trim().replace(/^@/, '').toLowerCase()
    if (!clean) return
    setSentNotice('')
    send.mutate(clean)
  }

  return (
    <>
      <AccountHeader />
      <main className={styles.layout} data-chat={activeId ? 'open' : undefined}>
        <div className={styles.sidebar}>
          <div className={styles.topBar}>
            <div>
              <h1>{t.menu.friends}</h1>
              {me?.settings.username && (
                <p className={styles.myHandle}>
                  {f.yourHandle} <strong>@{me.settings.username}</strong>
                </p>
              )}
            </div>
            {friends.length > 0 && (
              <Button variant="quiet" aria-expanded={showAddForm} onClick={() => setAdding((open) => !open)}>
                + {f.addTitle}
              </Button>
            )}
          </div>

          {!me?.settings.username && (
            <section className={cardStyles.card}>
              <h2>{f.pickUsernameTitle}</h2>
              <UsernameField />
            </section>
          )}

          {showAddForm && (
            <section className={cardStyles.card}>
              <h2>{f.addTitle}</h2>
              <ConfirmEmail onDone={() => addField.current?.focus()}>
                <form className={styles.addForm} onSubmit={submitAdd}>
                  <div className={styles.atInput}>
                    <span aria-hidden="true">@</span>
                    <input
                      ref={addField}
                      id={inputId}
                      value={target}
                      onChange={(event) => {
                        send.reset()
                        setSentNotice('')
                        setTarget(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                      }}
                      placeholder={f.usernamePlaceholder}
                      aria-label={f.username}
                      minLength={3}
                      maxLength={20}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      disabled={send.isPending}
                    />
                  </div>
                  <Button type="submit" disabled={send.isPending || target.trim().length < 3}>
                    {f.sendRequest}
                  </Button>
                </form>
              </ConfirmEmail>
              <p role="status" className={cardStyles.saved}>
                {sentNotice}
              </p>
              <p role="alert" className={styles.error}>
                {errorText(t, send.error)}
              </p>
            </section>
          )}

          {list.isPending && <p role="status">{t.loading}</p>}
          {list.error && <p role="alert">{errorText(t, list.error)}</p>}
          {actionError && <p role="alert">{errorText(t, actionError)}</p>}

          {incoming.length > 0 && (
            <section className={cardStyles.card}>
              <h2>{f.incomingTitle}</h2>
              <ul className={styles.people}>
                {incoming.map((person) => {
                  const av = avatarOf(person)
                  return (
                    <li key={person.id}>
                      <Avatar who={av.who} color={av.color} size={2.75} />
                      <div className={styles.info}>
                        <strong>{person.display_name || `@${person.username}`}</strong>
                        {person.username && <span>@{person.username}</span>}
                      </div>
                      {blocking === person.id ? (
                        <AskFirst
                          question={f.confirmBlock(person.display_name || `@${person.username}`)}
                          action={f.block}
                          busy={busy}
                          onCancel={() => setBlocking(undefined)}
                          onConfirm={() => block.mutate(person.id, { onSettled: () => setBlocking(undefined) })}
                        />
                      ) : (
                        <div className={styles.actions}>
                          <Button disabled={busy} onClick={() => accept.mutate(person.id)}>
                            {f.accept}
                          </Button>
                          <Button variant="quiet" disabled={busy} onClick={() => remove.mutate(person.id)}>
                            {f.decline}
                          </Button>
                          <Button variant="quiet" disabled={busy} onClick={() => setBlocking(person.id)}>
                            {f.block}
                          </Button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {list.data && (
            <section className={cardStyles.card}>
              <h2>{f.listTitle}</h2>
              {friends.length === 0 ? (
                <p>{f.empty}</p>
              ) : (
                <ul className={styles.chats}>
                  {friends.map((person) => {
                    const av = avatarOf(person)
                    const last = person.last_message
                    const selected = person.id === activeId
                    return (
                      <li key={person.id}>
                        <Link
                          to={`/amigos/${person.id}`}
                          className={styles.chatLink}
                          aria-current={selected ? 'page' : undefined}
                        >
                          <Avatar who={av.who} color={av.color} photo={av.photo} size={3} />
                          <div className={styles.chatMeta}>
                            <div className={styles.chatRow}>
                              <strong>{person.display_name || `@${person.username}`}</strong>
                              {last && <time dateTime={last.created_at}>{whenOf(last.created_at, code.split('-')[0])}</time>}
                            </div>
                            <span className={styles.preview}>
                              {last ? `${last.mine ? `${f.youPrefix} ` : ''}${last.body}` : `@${person.username}`}
                            </span>
                          </div>
                          {person.unread ? <span className={styles.unread}>{person.unread}</span> : null}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          )}

          {outgoing.length > 0 && (
            <section className={cardStyles.card}>
              <h2>{f.outgoingTitle}</h2>
              <ul className={styles.people}>
                {outgoing.map((person) => {
                  const av = avatarOf(person)
                  return (
                    <li key={person.id}>
                      <Avatar who={av.who} color={av.color} size={2.5} />
                      <div className={styles.info}>
                        <strong>{person.display_name || `@${person.username}`}</strong>
                        {person.username && <span>@{person.username}</span>}
                      </div>
                      <div className={styles.actions}>
                        <Button variant="quiet" disabled={busy} onClick={() => remove.mutate(person.id)}>
                          {f.cancelRequest}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {blocked.length > 0 && (
            <section className={cardStyles.card}>
              <h2>{f.blockedTitle}</h2>
              <ul className={styles.people}>
                {blocked.map((person) => {
                  const av = avatarOf(person)
                  return (
                    <li key={person.id}>
                      <Avatar who={av.who} color={av.color} size={2.5} />
                      <div className={styles.info}>
                        <strong>{person.display_name || `@${person.username}`}</strong>
                        {person.username && <span>@{person.username}</span>}
                      </div>
                      <div className={styles.actions}>
                        <Button variant="quiet" disabled={busy} onClick={() => remove.mutate(person.id)}>
                          {f.unblock}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>

        <div className={styles.chatArea}>
          {activeId ? (
            <ChatPanel
              key={activeId}
              id={activeId}
              friend={activeFriend}
              busy={busy}
              onRemove={(friendId) => remove.mutate(friendId)}
              onBlock={(friendId) => block.mutate(friendId)}
            />
          ) : (
            <div className={styles.placeholder}>
              <p>{f.pickChat}</p>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
