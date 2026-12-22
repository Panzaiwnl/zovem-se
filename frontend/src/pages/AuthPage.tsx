import { useEffect, useId, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { AuthFrame } from '../features/auth/AuthFrame'
import { PasswordField } from '../features/auth/PasswordField'
import { useAuthOptions, useEnter, useMe } from '../features/auth/useAuth'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from '../features/auth/auth.module.css'

/** The field an error is about: its code has the name of the field, as in "username_taken". */
const fieldOf = (error: unknown) => /username|email|password/.exec((error as { code?: string } | null)?.code ?? '')?.[0]

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const id = useId()
  const me = useMe()
  const { code, t } = useCourse()
  const enter = useEnter(mode, code)
  const isSignup = mode === 'signup'
  const options = useAuthOptions(!isSignup)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const wrong = fieldOf(enter.error)
  const problem = errorText(t, enter.error)

  // On a phone the field may be off the screen.
  useEffect(() => {
    if (wrong) document.getElementById(`${id}-${wrong}`)?.focus()
  }, [id, wrong, enter.error])

  if (me.data) return <Navigate to="/" replace />

  function submit() {
    if (!enter.isPending) enter.mutate(isSignup ? { email, password, username } : { email, password })
  }

  /** What was wrong with a field goes away once the person starts to fix it. */
  function edit(set: (value: string) => void, value: string) {
    if (wrong) enter.reset()
    set(value)
  }

  return (
    <AuthFrame
      title={isSignup ? t.signup : t.login}
      subtitle={isSignup ? t.signupSubtitle : t.loginSubtitle}
      onSubmit={submit}
    >
      {isSignup && (
        <div className={styles.course}>
          <CoursePicker />
        </div>
      )}

      {isSignup && (
        <div className={styles.field}>
          <label htmlFor={`${id}-username`}>{t.friends.username}</label>
          <div className={styles.handle}>
            <span aria-hidden="true">@</span>
            <input
              id={`${id}-username`}
              type="text"
              autoComplete="nickname"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.friends.usernamePlaceholder}
              minLength={3}
              maxLength={20}
              required
              aria-invalid={wrong === 'username' || undefined}
              aria-describedby={`${id}-username-error ${id}-username-hint`}
              value={username}
              onChange={(e) => edit(setUsername, e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            />
          </div>
          {wrong === 'username' && (
            <p id={`${id}-username-error`} role="alert" className={styles.error}>
              {problem}
            </p>
          )}
          <p id={`${id}-username-hint`} className={styles.hint}>
            {t.friends.usernameHelp}
          </p>
        </div>
      )}

      <div className={styles.field}>
        <label htmlFor={`${id}-email`}>{t.email}</label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          required
          aria-invalid={wrong === 'email' || undefined}
          aria-describedby={`${id}-email-error`}
          value={email}
          onChange={(e) => edit(setEmail, e.target.value)}
        />
        {wrong === 'email' && (
          <p id={`${id}-email-error`} role="alert" className={styles.error}>
            {problem}
          </p>
        )}
      </div>

      <PasswordField
        id={`${id}-password`}
        label={t.password}
        value={password}
        onChange={(value) => edit(setPassword, value)}
        isNew={isSignup}
        error={wrong === 'password' ? problem : undefined}
      />
      {!isSignup && options.data?.password_reset && (
        <p className={styles.forgot}>
          <Link to="/esqueci-a-senha">{t.passwordReset.forgot}</Link>
        </p>
      )}

      <div role="alert" className={styles.error}>
        {!wrong && problem}
      </div>

      <Button type="submit" disabled={enter.isPending}>
        {enter.isPending ? (isSignup ? t.signingUp : t.loggingIn) : isSignup ? t.signup : t.login}
      </Button>

      <p className={styles.switch}>
        {isSignup ? t.haveAccount : t.noAccount}{' '}
        <Link to={isSignup ? '/entrar' : '/cadastrar'}>{isSignup ? t.login : t.signup}</Link>
      </p>
    </AuthFrame>
  )
}
