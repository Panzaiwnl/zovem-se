import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { fetchLetter } from '../api/letter'
import buttonStyles from '../components/Button.module.css'
import { CityPattern } from '../components/CityPattern'
import { Notice } from '../components/Notice'
import { useTexts } from '../features/courses/CourseProvider'
import { LicitarHeart } from '../features/letter/LicitarHeart'
import { markLetterOpened } from '../features/letter/opened'
import styles from './LetterPage.module.css'

export function LetterPage() {
  const t = useTexts()
  const { data: letter, error } = useQuery({ queryKey: ['account', 'letter'], queryFn: fetchLetter })
  useEffect(markLetterOpened, [])

  if (error) return <Navigate to="/" replace />
  if (!letter) return <Notice>{t.loading}</Notice>
  return (
    <main className={styles.page} lang="hr">
      <div className={styles.letter} data-city="zagreb">
        <CityPattern className={styles.pattern} />
        <div className={styles.words}>
          <h1>{letter.title}</h1>
          {letter.text.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className={styles.heart}>
          <LicitarHeart name={letter.name} />
        </div>
      </div>

      <section className={styles.lesson}>
        <h2>{letter.intro}</h2>
        <ul>
          {letter.cards.map((card) => (
            <li key={card.front}>
              <LetterCard {...card} />
            </li>
          ))}
        </ul>
        <Link to="/" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
          {letter.continue}
        </Link>
      </section>
    </main>
  )
}

function LetterCard({ front, pronunciation, meaning }: { front: string; pronunciation: string; meaning: string }) {
  const [open, setOpen] = useState(false)
  return (
    <button type="button" className={styles.card} aria-expanded={open} onClick={() => setOpen(!open)}>
      <span className={styles.front} lang="pt-BR">
        {front}
      </span>
      <span className={styles.pronunciation}>{pronunciation}</span>
      {open && <span className={styles.meaning}>{meaning}</span>}
    </button>
  )
}
