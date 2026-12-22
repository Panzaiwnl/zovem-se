import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../api/client'
import { Button } from '../components/Button'
import { AuthFrame } from '../features/auth/AuthFrame'
import { PasswordField } from '../features/auth/PasswordField'
import { useResetPassword } from '../features/auth/useAuth'
import { useTexts } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from '../features/auth/auth.module.css'

/** Where the link in the email leads. The secret comes after the "#". */
export function ResetPage() {
  const t = useTexts()
  const { hash } = useLocation()
  const navigate = useNavigate()
  const reset = useResetPassword()
  const { reset: startOver } = reset
  const [token, setToken] = useState(hash.slice(1))
  const [password, setPassword] = useState('')

  // Out of the address bar and of the history. Another link may be opened in the same tab.
  useEffect(() => {
    if (!hash) return
    setToken(hash.slice(1))
    startOver()
    navigate('/nova-senha', { replace: true })
  }, [hash, navigate, startOver])

  const useless = !token || (reset.error instanceof ApiError && reset.error.code === 'invalid_reset')

  return (
    <AuthFrame
      title={t.passwordReset.newTitle}
      subtitle={reset.isSuccess || useless ? undefined : t.passwordReset.newText}
      onSubmit={() => !reset.isPending && !useless && reset.mutate({ token, password })}
    >
      {reset.isSuccess ? (
        <p role="status" className={styles.done}>
          {t.passwordReset.changed}
        </p>
      ) : useless ? (
        <div role="alert" className={styles.error}>
          {t.errors.invalid_reset}
        </div>
      ) : (
        <>
          <PasswordField label={t.security.new} value={password} onChange={setPassword} isNew />
          <div role="alert" className={styles.error}>
            {errorText(t, reset.error)}
          </div>
          <Button type="submit" disabled={reset.isPending}>
            {t.security.save}
          </Button>
        </>
      )}
      <p className={styles.switch}>
        {useless && !reset.isSuccess ? <Link to="/esqueci-a-senha">{t.passwordReset.another}</Link> : <Link to="/entrar">{t.login}</Link>}
      </p>
    </AuthFrame>
  )
}
