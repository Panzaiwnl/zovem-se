import { type FormEvent, useId, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { FlashCard } from '../components/FlashCard'
import { Logo } from '../components/Logo'
import { sampleCard } from '../components/sampleCard'
import { useEnter, useMe } from '../features/auth/useAuth'
import styles from './AuthPage.module.css'

const copy = {
  login: {
    title: 'Entrar',
    subtitle: 'Suas fichas estão onde você parou.',
    submit: 'Entrar',
    pending: 'Entrando…',
    question: 'Ainda não tem conta?',
    other: { to: '/cadastrar', label: 'Criar conta' },
  },
  signup: {
    title: 'Criar conta',
    subtitle: 'Seu progresso fica salvo e vai com você para qualquer aparelho.',
    submit: 'Criar conta',
    pending: 'Criando conta…',
    question: 'Já tem conta?',
    other: { to: '/entrar', label: 'Entrar' },
  },
}

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const id = useId()
  const me = useMe()
  const enter = useEnter(mode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const text = copy[mode]

  if (me.data) return <Navigate to="/" replace />

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!enter.isPending) enter.mutate({ email, password })
  }

  return (
    <div className={styles.page}>
      <aside className={styles.brand}>
        <Logo onBrand />
        <div className={styles.pitch}>
          <p className={styles.headline}>Aprenda croata do jeito que se fala na rua.</p>
          <div className={styles.sample}>
            <FlashCard card={sampleCard} revealed />
          </div>
        </div>
        <p className={styles.slogan}>fichas de idiomas, um dia de cada vez</p>
      </aside>

      <main className={styles.main}>
        <form className={styles.form} onSubmit={submit}>
          <h1>{text.title}</h1>
          <p className={styles.subtitle}>{text.subtitle}</p>

          <div className={styles.field}>
            <label htmlFor={`${id}-email`}>E-mail</label>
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
            <label htmlFor={`${id}-password`}>Senha</label>
            <div className={styles.password}>
              <input
                id={`${id}-password`}
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                aria-describedby={mode === 'signup' ? `${id}-hint` : undefined}
                minLength={mode === 'signup' ? 8 : undefined}
                maxLength={200}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {mode === 'signup' && (
              <p id={`${id}-hint`} className={styles.hint}>
                Use 8 caracteres ou mais.
              </p>
            )}
          </div>

          <div role="alert" className={styles.error}>
            {enter.error?.message}
          </div>

          <Button type="submit" disabled={enter.isPending}>
            {enter.isPending ? text.pending : text.submit}
          </Button>

          <p className={styles.switch}>
            {text.question} <Link to={text.other.to}>{text.other.label}</Link>
          </p>
        </form>
      </main>
    </div>
  )
}
