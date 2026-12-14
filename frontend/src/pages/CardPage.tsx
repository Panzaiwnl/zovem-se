import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { type Card, type CardInput, createCard, deleteCard, fetchDeckCards, updateCard } from '../api/decks'
import { AccountHeader } from '../components/AccountHeader'
import { Button } from '../components/Button'
import { Choices } from '../components/Choices'
import { useCourse, useTexts } from '../features/courses/CourseProvider'
import { errorText } from '../i18n'
import styles from './CardPage.module.css'

const registers: Card['register'][] = ['neutro', 'rua', 'formal']
const empty: CardInput = { front: '', translation: '', pronunciation: '', cultural_note: '', register: 'neutro' }

/** Stays open after saving, to write several cards in a row. */
export function NewCardPage() {
  const t = useTexts()
  const client = useQueryClient()
  // A new key clears the form and puts the focus back on the first field.
  const [written, setWritten] = useState(0)
  const create = useMutation({
    mutationFn: createCard,
    onSuccess: () => {
      setWritten((n) => n + 1)
      return client.invalidateQueries({ queryKey: ['account'] })
    },
  })
  return (
    <Page back="/" title={t.createCard}>
      <p className={styles.help}>{t.createCardHelp}</p>
      <CardForm key={written} initial={empty} isSaving={create.isPending} error={create.error} onSave={create.mutate} />
      <p role="status" className={styles.saved}>
        {create.data && !create.error && t.cardSaved(create.data.front)}
      </p>
    </Page>
  )
}

export function EditCardPage() {
  const t = useTexts()
  const { deck: deckId = '', card: cardId = '' } = useParams()
  const back = `/baralhos/${deckId}`
  const navigate = useNavigate()
  const client = useQueryClient()
  const deck = useQuery({ queryKey: ['account', 'cards', deckId], queryFn: () => fetchDeckCards(deckId) })
  const card = deck.data?.cards.find((c) => c.id === cardId)

  const done = () => {
    navigate(back, { replace: true })
    void client.invalidateQueries({ queryKey: ['account'] })
  }
  const update = useMutation({ mutationFn: (input: CardInput) => updateCard(cardId, input), onSuccess: done })
  const remove = useMutation({ mutationFn: () => deleteCard(cardId), onSuccess: done })
  const [confirming, setConfirming] = useState(false)

  // Official cards cannot be changed.
  if (deck.data && (deck.data.official || !card)) return <Navigate to={back} replace />
  return (
    <Page back={back} title={t.editCard}>
      {deck.isPending && <p role="status">{t.loading}</p>}
      {deck.error && <p role="alert">{errorText(t, deck.error)}</p>}
      {card && (
        <>
          <CardForm
            initial={{ ...card, cultural_note: card.cultural_note ?? '' }}
            isSaving={update.isPending || remove.isPending}
            error={update.error}
            onSave={update.mutate}
          />
          <section className={styles.remove}>
            {confirming ? (
              <>
                <p>{t.confirmDeleteCard}</p>
                <div className={styles.actions}>
                  <Button variant="quiet" autoFocus onClick={() => setConfirming(false)}>
                    {t.cancel}
                  </Button>
                  <Button disabled={remove.isPending} onClick={() => remove.mutate()}>
                    {t.deleteCard}
                  </Button>
                </div>
              </>
            ) : (
              <Button variant="quiet" onClick={() => setConfirming(true)}>
                {t.deleteCard}
              </Button>
            )}
            <p role="alert" className={styles.error}>
              {errorText(t, remove.error)}
            </p>
          </section>
        </>
      )}
    </Page>
  )
}

function Page({ back, title, children }: { back: string; title: string; children: ReactNode }) {
  const t = useTexts()
  return (
    <>
      <AccountHeader />
      <main className={styles.main}>
        <Link to={back} className={styles.back}>
          {back === '/' ? t.backToDecks : t.seeCards}
        </Link>
        <h1>{title}</h1>
        {children}
      </main>
    </>
  )
}

interface FormProps {
  initial: CardInput
  isSaving: boolean
  error: unknown
  onSave: (card: CardInput) => void
}

function CardForm({ initial, isSaving, error, onSave }: FormProps) {
  const id = useId()
  const { course, t } = useCourse()
  const [register, setRegister] = useState(initial.register)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const data = new FormData(event.currentTarget)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    onSave({
      front: text('front'),
      translation: text('translation'),
      pronunciation: text('pronunciation'),
      cultural_note: text('cultural_note'),
      register,
    })
  }

  const optional = <span className={styles.optional}>({t.optional})</span>
  return (
    <form className={styles.form} onSubmit={submit}>
      <div>
        <label htmlFor={`${id}-front`}>{t.cardFront(course?.name ?? '')}</label>
        <input
          id={`${id}-front`}
          name="front"
          lang={course?.target_language}
          defaultValue={initial.front}
          autoComplete="off"
          autoCapitalize="sentences"
          maxLength={200}
          required
          autoFocus
        />
      </div>
      <div>
        <label htmlFor={`${id}-translation`}>{t.translation}</label>
        <input id={`${id}-translation`} name="translation" defaultValue={initial.translation} autoComplete="off" maxLength={200} required />
      </div>
      <div>
        <label htmlFor={`${id}-pronunciation`}>
          {t.pronunciation} {optional}
        </label>
        <input id={`${id}-pronunciation`} name="pronunciation" defaultValue={initial.pronunciation} autoComplete="off" maxLength={200} />
      </div>
      <div>
        <label htmlFor={`${id}-note`}>
          {t.cardNote} {optional}
        </label>
        <textarea id={`${id}-note`} name="cultural_note" defaultValue={initial.cultural_note} rows={3} maxLength={1000} />
      </div>
      <Choices
        legend={t.whenToUse}
        value={register}
        options={registers.map((value) => ({ value, label: t.registers[value] }))}
        onChange={setRegister}
      />
      <p role="alert" className={styles.error}>
        {errorText(t, error)}
      </p>
      <Button type="submit" disabled={isSaving}>
        {t.saveCard}
      </Button>
    </form>
  )
}
