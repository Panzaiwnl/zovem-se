import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchFeed, type ReportReason, reportReasons } from '../api/feed'
import { acceptFriend, blockFriend, friendPhotoOf, removeFriend, sendFriendRequest } from '../api/friends'
import { fetchProfile, type PublicProfile, reportProfile } from '../api/profiles'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import buttonStyles from '../components/Button.module.css'
import { Flag } from '../components/Flag'
import { Icon } from '../components/Icon'
import { ConfirmEmail } from '../features/auth/ConfirmEmail'
import { useMe } from '../features/auth/useAuth'
import { type CharacterId, characters } from '../features/characters/characters'
import { useCourse } from '../features/courses/CourseProvider'
import { authorKey, feedKey, removePosts } from '../features/feed/cache'
import { tabsFor } from '../features/feed/languages'
import { PostCard } from '../features/feed/PostCard'
import { AskFirst } from '../features/friends/AskFirst'
import { nameOf } from '../features/profile/about'
import { Avatar } from '../features/profile/Avatar'
import { avatarColors, profileKey } from '../features/profile/profile'
import { earnedBy, levelOf } from '../features/progress/progress'
import { errorText } from '../i18n'
import feedStyles from './FeedPage.module.css'
import styles from './PersonPage.module.css'

const isMissing = (error: unknown) => (error as { status?: number } | null)?.status === 404

/** A person as the others see them: who they are, how far they got and what they posted. */
export function PersonPage() {
  const { username = '' } = useParams()
  const { t } = useCourse()
  const navigate = useNavigate()
  const title = useRef<HTMLHeadingElement>(null)

  const profile = useQuery({
    queryKey: profileKey(username),
    queryFn: () => fetchProfile(username),
    retry: (failures, error) => !isMissing(error) && failures < 1,
  })
  // Blocked from here, the person is no longer found, even if the profile is still kept.
  const missing = isMissing(profile.error)
  const person = missing ? undefined : profile.data

  const posts = useInfiniteQuery({
    queryKey: authorKey(person?.id ?? ''),
    queryFn: ({ pageParam }) => fetchFeed(undefined, pageParam, person!.id),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next ?? undefined,
    enabled: !!person,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
  const shown = posts.data?.pages.flatMap((page) => page.posts)

  // What had the focus went away with the person.
  useEffect(() => {
    if (missing && document.activeElement === document.body) title.current?.focus()
  }, [missing])

  return (
    <>
      <AccountHeader />
      <main className={feedStyles.main}>
        <h1 ref={title} tabIndex={-1} className={person && styles.title}>
          {person ? person.display_name || `@${person.username}` : t.menu.profile}
        </h1>
        <Link to="/feed" className={feedStyles.back}>
          <span aria-hidden="true">←</span> {t.feed.back}
        </Link>
        {profile.isPending && <p role="status">{t.loading}</p>}
        {missing && <p className={feedStyles.empty}>{t.person.missing}</p>}
        {profile.error && !missing && (
          <p role="alert" className={feedStyles.error}>
            {errorText(t, profile.error)}
          </p>
        )}
        {profile.error && !missing && !person && (
          <Button variant="quiet" onClick={() => profile.refetch()}>
            {t.retry}
          </Button>
        )}
        {person && (
          <>
            <Person key={person.id} person={person} />
            <h2>{t.person.posts}</h2>
            {posts.isPending && <p role="status">{t.loading}</p>}
            {posts.error && (
              <p role="alert" className={feedStyles.error}>
                {errorText(t, posts.error)}
              </p>
            )}
            {posts.error && !shown && (
              <Button variant="quiet" onClick={() => posts.refetch()}>
                {t.retry}
              </Button>
            )}
            {shown?.length === 0 && <p className={feedStyles.empty}>{t.person.noPosts}</p>}
            {shown?.map((post) => <PostCard key={post.id} post={post} onOpen={() => navigate(`/feed/${post.id}`)} />)}
            {posts.hasNextPage && (
              <Button variant="quiet" disabled={posts.isFetchingNextPage} onClick={() => posts.fetchNextPage()}>
                {t.feed.more}
              </Button>
            )}
          </>
        )}
      </main>
    </>
  )
}

function Person({ person }: { person: PublicProfile }) {
  const { code, t } = useCourse()
  const studied = tabsFor(person.course_code)[0]
  const reader = code.split('-')[0]
  const [year, month] = person.since.split('-').map(Number)
  const since = new Intl.DateTimeFormat(reader, { month: 'long', year: 'numeric' }).format(new Date(year, month - 1))
  const badges = earnedBy(person)

  return (
    <section className={styles.card} aria-label={`@${person.username}`}>
      <div className={styles.who}>
        <Avatar
          who={person.avatar in characters ? (person.avatar as CharacterId) : undefined}
          color={person.avatar_color && person.avatar_color in avatarColors ? person.avatar_color : 'green'}
          photo={friendPhotoOf(person)}
          size={6}
        />
        <div>
          <p className={styles.name}>{person.display_name || `@${person.username}`}</p>
          {person.display_name && <p>@{person.username}</p>}
          {person.country && <p>{nameOf('region', person.country, reader)}</p>}
          <p className={styles.studies}>
            <Flag language={studied} /> {t.person.learning(t.feed.languages[studied])}
          </p>
          <p>{t.person.since(since)}</p>
        </div>
      </div>

      {person.bio && <p className={styles.bio}>{person.bio}</p>}

      <ul className={styles.numbers}>
        <li>
          <Icon name="streak" size={2} /> {t.streak(person.streak)}
        </li>
        <li>
          <Icon name="level" size={2} /> {t.progress.level(levelOf(person.xp).level)}
        </li>
      </ul>

      {person.languages.length > 0 && (
        <>
          <h2>{t.about.languages}</h2>
          <ul className={styles.badges}>
            {person.languages.map((spoken) => (
              <li key={spoken.code}>
                <span>
                  <strong>{nameOf('language', spoken.code, reader)}</strong> · {t.about.levels[spoken.level]}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {person.interests.length > 0 && (
        <>
          <h2>{t.about.interests}</h2>
          <ul className={styles.badges}>
            {person.interests.map((interest) => (
              <li key={interest}>{t.about.interest[interest]}</li>
            ))}
          </ul>
        </>
      )}

      {badges.length > 0 && (
        <>
          <h2>{t.progress.badges}</h2>
          <ul className={styles.badges}>
            {badges.map((id) => (
              <li key={id}>
                <Icon name={id} size={2.5} /> {t.progress.badge[id][0]}
              </li>
            ))}
          </ul>
        </>
      )}

      <Relation person={person} />
    </section>
  )
}

/** What can be done about the person: ask to be friends, answer, talk or block. */
function Relation({ person }: { person: PublicProfile }) {
  const { t } = useCourse()
  const client = useQueryClient()
  const { data: me } = useMe()
  const id = useId()
  const [asking, setAsking] = useState<'add' | 'block' | 'report'>()
  const [reason, setReason] = useState<ReportReason>()
  const [thanked, setThanked] = useState(false)
  const addButton = useRef<HTMLButtonElement>(null)
  const blockButton = useRef<HTMLButtonElement>(null)
  const reportButton = useRef<HTMLButtonElement>(null)
  const actions = useRef<HTMLDivElement>(null)

  const act = useMutation({
    mutationFn: async (action: 'add' | 'accept' | 'undo' | 'block' | 'report') => {
      if (action === 'add') await sendFriendRequest(person.username)
      else if (action === 'accept') await acceptFriend(person.id)
      else if (action === 'undo') await removeFriend(person.id)
      else if (action === 'report') await reportProfile(person.username, reason!)
      else await blockFriend(person.id)
    },
    onSuccess: async (_, action) => {
      if (action === 'report') {
        setThanked(true)
        close('report')
      }
      if (action === 'block') {
        await client.cancelQueries({ queryKey: feedKey })
        removePosts(client, (post) => post.author.id === person.id)
        void client.invalidateQueries({ queryKey: feedKey })
      }
    },
    // Also after a failure: the other person may have acted meanwhile.
    onSettled: async () => {
      void client.invalidateQueries({ queryKey: ['account', 'friends'] })
      await client.invalidateQueries({ queryKey: profileKey(person.username) })
    },
  })

  function ask(about: 'add' | 'block' | 'report') {
    act.reset()
    setReason(undefined)
    setThanked(false)
    setAsking(about)
  }

  function close(about: 'add' | 'block' | 'report') {
    setAsking(undefined)
    // The button only comes back after this.
    setTimeout(() => ({ add: addButton, block: blockButton, report: reportButton })[about].current?.focus())
  }

  // The button that was pressed gave its place to another.
  useEffect(() => {
    if (act.isSuccess && document.activeElement === document.body) actions.current?.querySelector<HTMLElement>('a, button')?.focus()
  }, [person.relation, act.isSuccess])

  if (person.relation === 'self') {
    return (
      <div className={styles.actions}>
        <Link to="/perfil" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
          {t.profile.edit}
        </Link>
      </div>
    )
  }

  if (asking === 'block' || asking === 'report') {
    return (
      <>
        <AskFirst
          key={asking}
          question={asking === 'block' ? t.feed.askBlock(person.display_name || `@${person.username}`) : t.feed.reportWhy}
          action={asking === 'block' ? t.friends.block : t.feed.report}
          busy={asking === 'report' && !reason}
          pending={act.isPending}
          onCancel={() => {
            act.reset()
            close(asking)
          }}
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
          {errorText(t, act.error)}
        </p>
      </>
    )
  }

  const options = (
    <>
      <div ref={actions} className={styles.actions}>
        {person.relation === 'none' && (
          <Button
            ref={addButton}
            disabled={act.isPending}
            onClick={() => (me?.confirm_email ? ask('add') : act.mutate('add'))}
          >
            {t.friends.addTitle}
          </Button>
        )}
        {person.relation === 'sent' && (
          <Button variant="quiet" disabled={act.isPending} onClick={() => act.mutate('undo')}>
            {t.friends.cancelRequest}
          </Button>
        )}
        {person.relation === 'received' && (
          <>
            <Button disabled={act.isPending} onClick={() => act.mutate('accept')}>
              {t.person.accept}
            </Button>
            <Button variant="quiet" disabled={act.isPending} onClick={() => act.mutate('undo')}>
              {t.friends.decline}
            </Button>
          </>
        )}
        {person.relation === 'friends' && (
          <Link to={`/amigos/${person.id}`} className={`${buttonStyles.button} ${buttonStyles.primary}`}>
            {t.friends.message}
          </Link>
        )}
        <Button
          ref={blockButton}
          variant="quiet"
          disabled={act.isPending}
          onClick={() => ask('block')}
        >
          {t.friends.block}
        </Button>
        <Button ref={reportButton} variant="quiet" disabled={act.isPending} onClick={() => ask('report')}>
          {t.about.report}
        </Button>
      </div>
      <p role="status" className={styles.thanks}>
        {thanked && t.about.reportThanks}
      </p>
      <p role="alert" className={styles.error}>
        {errorText(t, act.error)}
      </p>
    </>
  )

  if (asking !== 'add') return options
  // Confirmed on another device, there is nothing to ask, and the options are back.
  return (
    <ConfirmEmail
      autoFocus
      onLater={() => close('add')}
      onDone={() => {
        setAsking(undefined)
        act.mutate('add')
      }}
    >
      {options}
    </ConfirmEmail>
  )
}
