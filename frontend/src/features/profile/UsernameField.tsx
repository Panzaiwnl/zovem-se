import { type FormEvent, useId, useState } from 'react'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import { useMe, useSaveUsername } from '../auth/useAuth'
import { useCourse } from '../courses/CourseProvider'
import styles from './Profile.module.css'

const cooldownMs = 30 * 24 * 60 * 60 * 1000

/** Lets the user pick or change their unique @username (once every 30 days). */
export function UsernameField() {
  const id = useId()
  const { code, t } = useCourse()
  const { data: me } = useMe()
  const save = useSaveUsername()
  const current = me?.settings.username ?? ''
  const [value, setValue] = useState(current)

  if (!me) return null

  const changedAt = me.settings.username_changed_at ? new Date(me.settings.username_changed_at) : undefined
  const nextChange = current && changedAt ? new Date(changedAt.getTime() + cooldownMs) : undefined
  const locked = nextChange !== undefined && nextChange.getTime() > Date.now()
  const nextDate = nextChange
    ? new Intl.DateTimeFormat(code.split('-')[0], { dateStyle: 'medium' }).format(nextChange)
    : ''

  function submit(event: FormEvent) {
    event.preventDefault()
    const clean = value.trim().replace(/^@/, '').toLowerCase()
    if (!clean || clean === current) return
    save.mutate(clean)
  }

  return (
    <form className={styles.usernameForm} onSubmit={submit}>
      <label htmlFor={id}>{t.friends.username}</label>
      <div className={styles.usernameRow}>
        <div className={styles.atInput}>
          <span aria-hidden="true">@</span>
          <input
            id={id}
            value={value}
            onChange={(event) => {
              save.reset()
              setValue(event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
            }}
            placeholder={t.friends.usernamePlaceholder}
            minLength={3}
            maxLength={20}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={locked || save.isPending}
          />
        </div>
        <Button type="submit" variant="quiet" disabled={locked || save.isPending || value.trim().length < 3 || value.trim() === current}>
          {t.friends.saveUsername}
        </Button>
      </div>
      <p className={styles.private}>
        {locked ? t.friends.usernameLocked(nextDate) : t.friends.usernameHelp}
      </p>
      <p role="status" className={styles.saved}>
        {save.isSuccess && t.settingsSaved}
      </p>
      <p role="alert" className={styles.error}>
        {errorText(t, save.error)}
      </p>
    </form>
  )
}
