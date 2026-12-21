import { type FormEvent, useId, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { useEnter, useMe } from '../features/auth/useAuth'
import { coverOf, duoHeaderOf } from '../features/characters/art'
import { speakerOf } from '../features/characters/characters'
import { DialogueBubble } from '../features/characters/DialogueBubble'
import { CoursePicker } from '../features/courses/CoursePicker'
import { useCourse } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from './AuthPage.module.css'

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const id = useId()
  const me = useMe()
  const { code, course, t } = useCourse()
  const enter = useEnter(mode, code)
  const isSignup = mode === 'signup'
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const speaker = speakerOf(code.split('-')[1])
  // A tall drawing fills the panel. Without one, the wide one of the two goes at the bottom.
  const cover = coverOf(code)
  const header = cover ? undefined : duoHeaderOf(code)
  const art = cover ?? header?.image

  if (me.data) return <Navigate to="/" replace />

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!enter.isPending) enter.mutate(isSignup ? { email, password, username } : { email, password })
  }

  return (
    <div className={styles.page}>
      <aside className={styles.brand} data-art={cover ? speaker : header && 'wide'} style={{ background: header?.background }}>
        <img src={art} alt="" className={styles.art} />
        <Link to="/" className={styles.home}>
          <Logo onBrand />
        </Link>
        <p className={styles.headline}>{t.headline}</p>
        <div className={styles.stage}>
          {course?.sample && (
            <div className={styles.sample} data-speaker={speaker}>
              <DialogueBubble
                speaker={speaker}
                text={course.sample.front}
                lang={course.target_language}
                translation={course.sample.translation}
              />
            </div>
          )}
        </div>
      </aside>

      <main className={styles.main}>
        <form className={styles.form} onSubmit={submit}>
          <h1>{isSignup ? t.signup : t.login}</h1>
          <p className={styles.subtitle}>{isSignup ? t.signupSubtitle : t.loginSubtitle}</p>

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
