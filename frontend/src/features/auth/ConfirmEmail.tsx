import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import type { Credentials } from '../../api/me'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import { useTexts } from '../courses/CourseProvider'
import authStyles from './auth.module.css'
import styles from './ConfirmEmail.module.css'
import { PasswordField } from './PasswordField'
import { useConfirmEmail, useCorrectEmail, useMe, useSendEmailCode } from './useAuth'

interface Props {
  /** What waits for the confirmation. Shown once there is nothing to confirm. */
  children?: ReactNode
  /** It took the place of the button that was pressed, so the focus comes here. */
  autoFocus?: boolean
  /** Confirmed from here: whatever was waiting can go on. */
  onDone?: () => void
  /** Offers to leave it for later. */
  onLater?: () => void
}

/**
 * Sends a code by email and asks for it, in the place of whatever waits for that.
 * It has forms, so it never goes inside one.
 */
export function ConfirmEmail({ children, autoFocus, onDone, onLater }: Props) {
  const id = useId()
  const t = useTexts()
  const { data: me } = useMe()
  const send = useSendEmailCode()
  const confirm = useConfirmEmail()
  const correct = useCorrectEmail()
  const [code, setCode] = useState('')
  const [again, setAgain] = useState(false)
  /** The right email, while it is being written. */
  const [draft, setDraft] = useState<Credentials>()
  const box = useRef<HTMLDivElement>(null)

  const needed = me?.confirm_email
  const email = me?.email ?? ''
  const busy = send.isPending || confirm.isPending || correct.isPending
  // Another box on the page may be the one that confirmed it.
  const done = !needed && [send.data, confirm.data].some((answer) => answer && !answer.confirm_email)

  useEffect(() => {
    if (done) onDone?.()
  }, [done])

  // What was pressed went away or was disabled. The focus goes on to what comes
  // next, unless the person is already somewhere else.
  const turn = [draft ? 'correct' : needed, send.data, confirm.error]
  const last = useRef<unknown[]>(autoFocus ? [] : turn)
  useEffect(() => {
    if (turn.every((value, i) => value === last.current[i])) return
    last.current = turn
    const focused = document.activeElement
    if (focused !== document.body && !box.current?.contains(focused)) return
    const next = box.current?.querySelector<HTMLInputElement | HTMLButtonElement>('input, button')
    next?.focus()
    // A wrong code gives way to the next one typed.
    if (confirm.error && next instanceof HTMLInputElement) next.select()
  })

  function forget() {
    send.reset()
    confirm.reset()
    correct.reset()
  }

  function askForCode() {
    forget()
    setCode('')
    setAgain(needed === 'sent')
    send.mutate()
  }

  function submitCode(event: FormEvent) {
    event.preventDefault()
    if (busy || code.length < 6) return
    forget()
    confirm.mutate(code)
  }

  function submitEmail(event: FormEvent) {
    event.preventDefault()
    if (busy || !draft) return
    forget()
    correct.mutate(draft, { onSuccess: () => setDraft(undefined) })
  }

  const others = (
    <>
      <Button
        variant="quiet"
        disabled={busy}
        onClick={() => {
          forget()
          setDraft({ email, password: '' })
        }}
      >
        {t.confirmEmail.fix}
      </Button>
      {onLater && (
        <Button variant="quiet" disabled={busy} onClick={onLater}>
          {t.confirmEmail.later}
        </Button>
      )}
    </>
  )

  const problem = (
    <p role="alert" className={styles.error}>
      {errorText(t, send.error ?? confirm.error ?? correct.error)}
    </p>
  )

  return (
    <>
      {(needed || done) && (
        <div className={styles.place}>
          {needed && (
            <div ref={box} role="group" aria-labelledby={id} className={styles.box}>
              <p id={id} className={styles.title}>
                {t.confirmEmail.title}
              </p>
              {draft ? (
                <form className={styles.form} onSubmit={submitEmail}>
                  <div className={authStyles.field}>
                    <label htmlFor={`${id}-email`}>{t.confirmEmail.newEmail}</label>
                    <input
                      id={`${id}-email`}
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                      value={draft.email}
                      onChange={(event) => setDraft({ ...draft, email: event.target.value })}
                    />
                  </div>
                  <PasswordField
                    label={t.security.current}
                    value={draft.password}
                    onChange={(password) => setDraft({ ...draft, password })}
                  />
                  {problem}
                  <div className={styles.actions}>
                    <Button type="submit" disabled={busy}>
                      {t.confirmEmail.saveEmail}
                    </Button>
                    <Button
                      variant="quiet"
                      disabled={busy}
                      onClick={() => {
                        forget()
                        setDraft(undefined)
                      }}
                    >
                      {t.cancel}
                    </Button>
                  </div>
                </form>
              ) : needed === 'sent' ? (
                <form className={styles.form} onSubmit={submitCode}>
                  <p>{t.confirmEmail.sentTo}</p>
                  <p className={styles.email}>{email}</p>
                  <p id={`${id}-help`} className={styles.help}>
                    {t.confirmEmail.sentHelp}
                  </p>
                  <div className={`${authStyles.field} ${styles.code}`}>
                    <label htmlFor={`${id}-code`}>{t.confirmEmail.code}</label>
                    <input
                      id={`${id}-code`}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      aria-describedby={`${id}-help`}
                      required
                      value={code}
                      // No maxLength: it would cut a code pasted with spaces before they are taken out.
                      onChange={(event) => {
                        confirm.reset()
                        setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                      }}
                    />
                  </div>
                  {problem}
                  <div className={styles.actions}>
                    <Button type="submit" disabled={busy || code.length < 6}>
                      {t.confirmEmail.confirm}
                    </Button>
                    <Button variant="quiet" disabled={busy} onClick={askForCode}>
                      {t.confirmEmail.again}
                    </Button>
                    {others}
                  </div>
                </form>
              ) : (
                <>
                  <p>{t.confirmEmail.why}</p>
                  <p className={styles.email}>{email}</p>
                  {problem}
                  <div className={styles.actions}>
                    <Button disabled={busy} onClick={askForCode}>
                      {t.confirmEmail.send}
                    </Button>
                    {others}
                  </div>
                </>
              )}
            </div>
          )}
          <p role="status" className={styles.done}>
            {done ? t.confirmEmail.done : send.isSuccess && again && t.confirmEmail.sentAgain}
          </p>
        </div>
      )}
      {!needed && children}
    </>
  )
}
