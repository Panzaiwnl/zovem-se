import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/Button'
import { AuthFrame } from '../features/auth/AuthFrame'
import { useForgotPassword } from '../features/auth/useAuth'
import { useTexts } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from '../features/auth/auth.module.css'

/** Asks for the link to choose a new password. It never tells whether the account exists. */
export function ForgotPage() {
  const id = useId()
  const t = useTexts()
  const ask = useForgotPassword()
  const [email, setEmail] = useState('')

  return (
    <AuthFrame
      title={t.passwordReset.forgotTitle}
      subtitle={ask.isSuccess ? undefined : t.passwordReset.forgotText}
      onSubmit={() => !ask.isPending && ask.mutate(email)}
    >
      {ask.isSuccess ? (
        <p role="status" className={styles.done}>
          {t.passwordReset.sent}
        </p>
      ) : (
        <>
          <div className={styles.field}>
            <label htmlFor={id}>{t.email}</label>
            <input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div role="alert" className={styles.error}>
            {errorText(t, ask.error)}
          </div>
          <Button type="submit" disabled={ask.isPending}>
            {t.passwordReset.send}
          </Button>
        </>
      )}
      <p className={styles.switch}>
        <Link to="/entrar">{t.passwordReset.back}</Link>
      </p>
    </AuthFrame>
  )
}
