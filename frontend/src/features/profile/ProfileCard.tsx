import { type FormEvent, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Me, Settings } from '../../api/me'
import { Button } from '../../components/Button'
import { Choices } from '../../components/Choices'
import { errorText } from '../../i18n'
import { useMe, useSaveSettings } from '../auth/useAuth'
import { type CharacterId, characters } from '../characters/characters'
import { useCourse } from '../courses/CourseProvider'
import { type About, maxBio } from './about'
import { AboutFields, bioLetters } from './AboutFields'
import { Avatar } from './Avatar'
import styles from './Profile.module.css'
import { PhotoPicker } from './PhotoPicker'
import { type AvatarColor, avatarColors, personPath, profileOf, reasons } from './profile'
import { UsernameField } from './UsernameField'

/** Who is learning: the face, the name and the reason, and a way to change them. */
export function ProfileCard({ className }: { className: string }) {
  const { course, t } = useCourse()
  const { data: me } = useMe()
  const [editing, setEditing] = useState(false)
  if (!me) return null
  const { name, avatar, color, photo, reason } = profileOf(me)
  if (editing) {
    return (
      <section className={className}>
        <h2>{t.profile.edit}</h2>
        <ProfileForm me={me} onDone={() => setEditing(false)} />
      </section>
    )
  }
  return (
    <section className={className}>
      <div className={styles.who}>
        <Avatar who={avatar} color={color} photo={photo} size={6} />
        <div>
          <h2>{name || t.profile.invite}</h2>
          {me.settings.username && <p className={styles.handle}>@{me.settings.username}</p>}
          <p>{[course?.name, reason && t.profile.reasons[reason]].filter(Boolean).join(' · ')}</p>
          <Button variant="quiet" onClick={() => setEditing(true)}>
            {t.profile.edit}
          </Button>
          {me.settings.username && <Link to={personPath(me.settings.username)}>{t.person.asSeen}</Link>}
        </div>
      </div>
    </section>
  )
}

function ProfileForm({ me, onDone }: { me: Me; onDone: () => void }) {
  const { t } = useCourse()
  const id = useId()
  const save = useSaveSettings()
  const now = profileOf(me)
  const [name, setName] = useState(now.name)
  const [avatar, setAvatar] = useState(now.avatar)
  const [color, setColor] = useState<AvatarColor>(now.color)
  const [reason, setReason] = useState<Settings['reason']>(now.reason ?? '')
  const { country, bio, languages, interests } = me.settings
  const [about, setAbout] = useState<About>({ country, bio, languages, interests })

  function submit(event: FormEvent) {
    event.preventDefault()
    save.mutate(
      {
        display_name: name.trim(),
        avatar: avatar ?? '',
        avatar_color: color,
        reason,
        ...about,
        bio: about.bio.trim(),
      },
      { onSuccess: onDone },
    )
  }

  return (
    <div className={styles.editor}>
      <div className={styles.photoSection}>
        <Avatar who={avatar} color={color} photo={now.photo} size={5} />
        <PhotoPicker hasPhoto={now.photo !== undefined} />
      </div>
      <div className={styles.usernameSection}>
        <UsernameField />
      </div>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.name}>
          <div>
            <label htmlFor={`${id}-name`}>
              {t.profile.name} <span>({t.optional})</span>
            </label>
            <input
              id={`${id}-name`}
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="nickname"
              maxLength={40}
              autoFocus
            />
          </div>
        </div>
      {/* The photo takes the place of the face. The one chosen before comes back without it. */}
      {!now.photo && (
        <>
          <fieldset className={styles.picks}>
            <legend>{t.profile.avatar}</legend>
            <label title={t.profile.plain}>
              <input type="radio" name={`${id}-avatar`} aria-label={t.profile.plain} checked={!avatar} onChange={() => setAvatar(undefined)} />
              <Avatar color={color} size={2.75} />
            </label>
            {(Object.keys(characters) as CharacterId[]).map((who) => (
              <label key={who} title={characters[who].name}>
                <input type="radio" name={`${id}-avatar`} aria-label={characters[who].name} checked={avatar === who} onChange={() => setAvatar(who)} />
                <Avatar who={who} color={color} size={2.75} />
              </label>
            ))}
          </fieldset>
          <fieldset className={styles.picks}>
            <legend>{t.profile.color}</legend>
            {(Object.keys(avatarColors) as AvatarColor[]).map((option) => (
              <label key={option} title={t.profile.colors[option]}>
                <input type="radio" name={`${id}-color`} aria-label={t.profile.colors[option]} checked={color === option} onChange={() => setColor(option)} />
                <span className={styles.color} style={{ background: avatarColors[option] }} />
              </label>
            ))}
          </fieldset>
        </>
      )}
      <AboutFields value={about} onChange={(changes) => setAbout((old) => ({ ...old, ...changes }))} />
      <Choices
        legend={t.profile.why}
        value={reason}
        options={[...reasons.map((value) => ({ value, label: t.profile.reasons[value] })), { value: '' as const, label: t.profile.noReason }]}
        onChange={setReason}
      />
      <p className={styles.private}>{t.profile.whoSees}</p>
      <p role="alert" className={styles.error}>
        {errorText(t, save.error)}
      </p>
      <div className={styles.actions}>
        <Button type="submit" disabled={save.isPending || bioLetters(about.bio) > maxBio}>
          {t.profile.save}
        </Button>
        <Button variant="quiet" onClick={onDone}>
          {t.profile.cancel}
        </Button>
      </div>
    </form>
    </div>
  )
}
