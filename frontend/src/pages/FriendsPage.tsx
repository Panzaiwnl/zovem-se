import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useId, useState } from 'react'
import { Link } from 'react-router-dom'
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
import buttonStyles from '../components/Button.module.css'
import { useMe } from '../features/auth/useAuth'
import { type CharacterId, characters } from '../features/characters/characters'
import { useTexts } from '../features/courses/CourseProvider'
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

/** Add friends by unique @username, manage requests and see your friends list. */
export function FriendsPage() {
  const id = useId()
  const t = useTexts()
  const f = t.friends
  const client = useQueryClient()
  const { data: me } = useMe()
  const [target, setTarget] = useState('')
  const [sentNotice, setSentNotice] = useState('')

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
  const remove = useMutation({ mutationFn: removeFriend, onSuccess: invalidate })
  const block = useMutation({ mutationFn: blockFriend, onSuccess: invalidate })

  const busy = accept.isPending || remove.isPending || block.isPending
  const actionError = accept.error ?? remove.error ?? block.error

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
      <main className={cardStyles.main}>
        <h1>{t.menu.friends}</h1>

        <section className={`${cardStyles.card} ${cardStyles.wide}`}>
          {me?.settings.username ? (
            <div className={styles.myHandle}>
              <p>
                {f.yourHandle} <strong>@{me.settings.username}</strong>
              </p>
              <p>{f.shareHandle}</p>
            </div>
          ) : (
            <>
              <h2>{f.pickUsernameTitle}</h2>
              <UsernameField />
            </>
          )}
        </section>

        <section className={`${cardStyles.card} ${cardStyles.wide}`}>
          <h2>{f.addTitle}</h2>
          <form className={styles.addForm} onSubmit={submitAdd}>
            <div className={styles.atInput}>
              <span aria-hidden="true">@</span>
              <input
                id={id}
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
          <p role="status" className={cardStyles.saved}>
            {sentNotice}
          </p>
          <p role="alert" className={styles.error}>
            {errorText(t, send.error)}
          </p>
        </section>

        {list.isPending && <p role="status">{t.loading}</p>}
        {list.error && <p role="alert">{errorText(t, list.error)}</p>}
        {actionError && <p role="alert">{errorText(t, actionError)}</p>}

        {list.data && list.data.incoming.length > 0 && (
          <section className={`${cardStyles.card} ${cardStyles.wide}`}>
            <h2>{f.incomingTitle}</h2>
            <ul className={styles.people}>
              {list.data.incoming.map((person) => {
                const av = avatarOf(person)
                return (
                  <li key={person.id}>
                    <Avatar who={av.who} color={av.color} size={3} />
                    <div className={styles.info}>
                      <strong>{person.display_name || `@${person.username}`}</strong>
                      {person.username && <span>@{person.username}</span>}
                    </div>
                    <div className={styles.actions}>
                      <Button disabled={busy} onClick={() => accept.mutate(person.id)}>
                        {f.accept}
                      </Button>
                      <Button variant="quiet" disabled={busy} onClick={() => remove.mutate(person.id)}>
                        {f.decline}
                      </Button>
                      <Button variant="quiet" disabled={busy} onClick={() => block.mutate(person.id)}>
                        {f.block}
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {list.data && (
          <section className={`${cardStyles.card} ${cardStyles.wide}`}>
            <h2>{f.listTitle}</h2>
            {list.data.friends.length === 0 ? (
              <p>{f.empty}</p>
            ) : (
              <ul className={styles.people}>
                {list.data.friends.map((person) => {
                  const av = avatarOf(person)
                  return (
                    <li key={person.id}>
                      <Avatar who={av.who} color={av.color} photo={av.photo} size={3} />
                      <div className={styles.info}>
                        <strong>{person.display_name || `@${person.username}`}</strong>
                        {person.username && <span>@{person.username}</span>}
                      </div>
                      <div className={styles.actions}>
                        <Link to={`/amigos/${person.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
                          {f.message}
                          {person.unread ? <span className={styles.unread}>{person.unread}</span> : null}
                        </Link>
                        <Button variant="quiet" disabled={busy} onClick={() => remove.mutate(person.id)}>
                          {f.remove}
                        </Button>
                        <Button variant="quiet" disabled={busy} onClick={() => block.mutate(person.id)}>
                          {f.block}
                        </Button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )}

        {list.data && list.data.outgoing.length > 0 && (
          <section className={cardStyles.card}>
            <h2>{f.outgoingTitle}</h2>
            <ul className={styles.people}>
              {list.data.outgoing.map((person) => {
                const av = avatarOf(person)
                return (
                  <li key={person.id}>
                    <Avatar who={av.who} color={av.color} size={2.75} />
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

        {list.data && list.data.blocked.length > 0 && (
          <section className={cardStyles.card}>
            <h2>{f.blockedTitle}</h2>
            <ul className={styles.people}>
              {list.data.blocked.map((person) => {
                const av = avatarOf(person)
                return (
                  <li key={person.id}>
                    <Avatar who={av.who} color={av.color} size={2.75} />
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
      </main>
    </>
  )
}
