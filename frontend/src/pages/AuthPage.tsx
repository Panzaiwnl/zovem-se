import { useId, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { AuthFrame } from '../features/auth/AuthFrame'
import { PasswordField } from '../features/auth/PasswordField'
import { useAuthOptions, useEnter, useMe } from '../features/auth/useAuth'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from '../features/auth/auth.module.css'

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

  if (me.data) return <Navigate to="/" replace />

  function submit() {
    if (!enter.isPending) enter.mutate(isSignup ? { email, password, username } : { email, password })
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
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder={t.friends.usernamePlaceholder}
              minLength={3}
              maxLength={20}
              required
              aria-describedby={`${id}-username-hint`}
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
            />
          </div>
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
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <PasswordField label={t.password} value={password} onChange={setPassword} isNew={isSignup} />
      {!isSignup && options.data?.password_reset && (
        <p className={styles.forgot}>
          <Link to="/esqueci-a-senha">{t.passwordReset.forgot}</Link>
        </p>
      )}

      <div role="alert" className={styles.error}>
        {errorText(t, enter.error)}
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
