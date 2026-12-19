import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { fetchLetter, letterPhotoUrl, type LetterWord } from '../api/letter'
import buttonStyles from '../components/Button.module.css'
import { CityPattern } from '../components/CityPattern'
import { Notice } from '../components/Notice'
import { useTexts } from '../features/courses/CourseProvider'
import { LicitarHeart } from '../features/letter/LicitarHeart'
import { markLetterOpened } from '../features/letter/opened'
import styles from './LetterPage.module.css'

/** A trip: the photo that opens it, the ticket, the moments and the letter. */
export function LetterPage() {
  const t = useTexts()
  const { data: letter, error } = useQuery({ queryKey: ['account', 'letter'], queryFn: fetchLetter })
  useEffect(markLetterOpened, [])

  if (error) return <Navigate to="/" replace />
  if (!letter) return <Notice>{t.loading}</Notice>
  const { cover, ticket } = letter
  return (
    <main className={styles.page} lang="hr">
      <header className={styles.cover}>
        <img src={letterPhotoUrl(cover.name)} alt={cover.alt} />
        <div className={styles.title}>
          <h1>{letter.title}</h1>
          <p>{letter.subtitle}</p>
        </div>
      </header>

      <section className={styles.trip}>
        <div className={styles.ticket}>
          <h2>{ticket.title}</h2>
          <p className={styles.route}>
            <span>{ticket.from}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
            </svg>
            <span>{ticket.to}</span>
          </p>
          <dl>
            {ticket.details.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className={styles.note}>{ticket.note}</p>
      </section>

      <section className={styles.lesson}>
        <h2>{letter.intro}</h2>
        <div className={styles.photos}>
          {letter.photos.map(({ name, alt, caption, card }) => (
            <div key={name} className={styles.moment}>
              <figure>
                <img src={letterPhotoUrl(name)} alt={alt} />
                <figcaption>{caption}</figcaption>
              </figure>
              <LetterCard {...card} />
            </div>
          ))}
        </div>
        <ul>
          {letter.cards.map((card) => (
            <li key={card.front}>
              <LetterCard {...card} />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.letter} data-city="zagreb">
        <CityPattern className={styles.pattern} />
        <div className={styles.heart}>
          <LicitarHeart name={letter.name} />
        </div>
        <div className={styles.words}>
          {letter.text.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <Link to="/" className={`${buttonStyles.button} ${buttonStyles.quiet}`}>
            {letter.continue}
          </Link>
        </div>
      </section>
    </main>
  )
}

function LetterCard({ front, pronunciation, meaning }: LetterWord) {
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
