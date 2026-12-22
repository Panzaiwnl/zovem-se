import { type FormEvent, useState } from 'react'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import { useTexts } from '../courses/CourseProvider'
import { ConfirmEmail } from './ConfirmEmail'
import { PasswordField } from './PasswordField'
import styles from './Security.module.css'
import { useChangePassword, useLogoutOthers, useMe } from './useAuth'

/** Confirming the email, changing the password and leaving the account everywhere else. */
export function Security() {
  const t = useTexts()
  const { data: me } = useMe()
  const change = useChangePassword()
  const leave = useLogoutOthers()
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')

  function close() {
    setOpen(false)
    setCurrent('')
    setPassword('')
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (change.isPending) return
    leave.reset()
    change.mutate({ current, password }, { onSuccess: close })
  }

  return (
    <section>
      <h2>{t.security.title}</h2>
      <ConfirmEmail />
      {open ? (
        <form className={styles.form} onSubmit={submit}>
          {/* Password managers need to know which account this is. */}
          <input type="text" autoComplete="username" value={me?.email ?? ''} readOnly hidden />
          <PasswordField label={t.security.current} value={current} onChange={setCurrent} />
          <PasswordField label={t.security.new} value={password} onChange={setPassword} isNew />
          <p className={styles.hint}>{t.security.changeHelp}</p>
          <div className={styles.actions}>
            <Button type="submit" disabled={change.isPending}>
              {t.security.save}
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                change.reset()
                close()
              }}
            >
              {t.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <div className={styles.actions}>
          <Button
            variant="quiet"
            onClick={() => {
              change.reset()
              setOpen(true)
            }}
          >
            {t.security.change}
          </Button>
          <Button
            variant="quiet"
            disabled={leave.isPending}
            onClick={() => {
              change.reset()
              leave.mutate()
            }}
          >
            {t.security.logoutOthers}
          </Button>
        </div>
      )}
      <p role="status" className={styles.done}>
        {change.isSuccess ? t.security.changed : leave.isSuccess && t.security.loggedOutOthers}
      </p>
      <p role="alert" className={styles.error}>
        {errorText(t, change.error ?? leave.error)}
      </p>
    </section>
  )
}
