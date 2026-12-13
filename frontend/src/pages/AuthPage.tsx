import { type FormEvent, useId, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { FlashCard } from '../components/FlashCard'
import { Logo } from '../components/Logo'
import { useEnter, useMe } from '../features/auth/useAuth'
import { useCourse } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from './AuthPage.module.css'

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const id = useId()
  const me = useMe()
  const { code, course, t } = useCourse()
  const enter = useEnter(mode, code)
  const isSignup = mode === 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (me.data) return <Navigate to="/" replace />

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!enter.isPending) enter.mutate({ email, password })
  }

  return (
    <div className={styles.page}>
      <aside className={styles.brand}>
        <Link to="/" className={styles.home}>
          <Logo onBrand />
        </Link>
        <div className={styles.pitch}>
          <p className={styles.headline}>{t.headline}</p>
          {course?.sample && (
            <div className={styles.sample}>
              <FlashCard card={course.sample} lang={course.target_language} />
            </div>
          )}
        </div>
        <p className={styles.slogan}>{t.slogan}</p>
      </aside>

      <main className={styles.main}>
        <form className={styles.form} onSubmit={submit}>
          <h1>{isSignup ? t.signup : t.login}</h1>
          <p className={styles.subtitle}>{isSignup ? t.signupSubtitle : t.loginSubtitle}</p>

          {isSignup && course && (
            <p className={styles.course}>
              <span>
                <strong>{course.name}</strong> {course.place}
              </span>
              <Link to="/">{t.changeCourse}</Link>
            </p>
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

          <div className={styles.field}>
            <label htmlFor={`${id}-password`}>{t.password}</label>
            <div className={styles.password}>
              <input
                id={`${id}-password`}
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                aria-describedby={isSignup ? `${id}-hint` : undefined}
                minLength={isSignup ? 8 : undefined}
                maxLength={200}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? t.hidePassword : t.showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? t.hide : t.show}
              </button>
            </div>
            {isSignup && (
              <p id={`${id}-hint`} className={styles.hint}>
                {t.passwordHint}
              </p>
            )}
          </div>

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
        </form>
      </main>
    </div>
  )
}
