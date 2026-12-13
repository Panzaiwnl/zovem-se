import { useState } from 'react'
import { Button } from '../components/Button'
import { FlashCard } from '../components/FlashCard'
import { Logo } from '../components/Logo'
import { sampleCard } from '../components/sampleCard'
import { useLogout, useMe } from '../features/auth/useAuth'
import styles from './HomePage.module.css'

/** Placeholder until the study screen takes over the home route. */
export function HomePage() {
  const { data: me } = useMe()
  const logout = useLogout()
  const [revealed, setRevealed] = useState(false)

  return (
    <>
      <header className={styles.header}>
        <div>
          <Logo />
          <div className={styles.account}>
            <span>{me?.email}</span>
            <Button variant="quiet" disabled={logout.isPending} onClick={() => logout.mutate()}>
              Sair
            </Button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        {logout.error && <p role="alert">{logout.error.message}</p>}
        <div>
          <h1>Sua conta está pronta</h1>
          <p className={styles.intro}>A sessão de estudo é a próxima parte do app. Enquanto isso, veja como é uma ficha.</p>
        </div>
        <div aria-live="polite">
          <FlashCard card={sampleCard} revealed={revealed} />
        </div>
        <Button onClick={() => setRevealed(!revealed)}>{revealed ? 'Esconder resposta' : 'Virar ficha'}</Button>
      </main>
    </>
  )
}
