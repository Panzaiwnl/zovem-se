import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import buttonStyles from '../../components/Button.module.css'
import { useMe } from '../auth/useAuth'
import { useTexts } from '../courses/CourseProvider'
import { personPath } from './profile'
import styles from './PublicNotice.module.css'

const keyOf = (user: string) => `zovemse.publicProfile.${user}`

/**
 * Says once, on each device, that the others can now see the profile. Without
 * a @username there is no public profile yet, so it waits for one.
 */
export function PublicNotice() {
  const id = useId()
  const t = useTexts()
  const { data: me } = useMe()
  const [closed, setClosed] = useState<string>()
  if (!me?.settings.username || closed === me.id || localStorage.getItem(keyOf(me.id))) return null

  function close() {
    localStorage.setItem(keyOf(me!.id), 'seen')
    setClosed(me!.id)
  }

  return (
    <section className={styles.notice} aria-labelledby={id} data-public-notice="">
      <h2 id={id}>{t.person.noticeTitle}</h2>
      <p>{t.profile.whoSees}</p>
      <div className={styles.actions}>
        <Link to={personPath(me.settings.username)} className={`${buttonStyles.button} ${buttonStyles.quiet}`} onClick={close}>
          {t.person.noticeOpen}
        </Link>
        <Button onClick={close}>{t.person.noticeClose}</Button>
      </div>
    </section>
  )
}
