import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type RefObject, useId, useState } from 'react'
import type { Cases, Decision } from '../../api/moderation'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import styles from '../../pages/ModerationPage.module.css'
import { useTexts } from '../courses/CourseProvider'
import { AskFirst } from '../friends/AskFirst'
import { casesKey } from './useCases'

type Action = 'keep' | 'remove' | 'suspend'

interface Props {
  /** For each action, its button, the question before it and the button that confirms. */
  questions: Record<Action, { button: string; question: string; confirm: string }>
  decide: (decision: Decision) => Promise<void>
  /** The list without the case that was decided. */
  without: (list: Cases) => Cases
  /** What the decision changed elsewhere. */
  onDone: () => void
  card: RefObject<HTMLElement>
  onGone: (gone: boolean) => void
}

/** The three ways out of a case. Each one asks first. */
export function Decide({ questions, decide, without, onDone, card, onGone }: Props) {
  const id = useId()
  const t = useTexts()
  const client = useQueryClient()
  const [asking, setAsking] = useState<Action>()
  /** The question just cancelled, whose button gets the focus back. */
  const [cancelled, setCancelled] = useState<Action>()
  const [length, setLength] = useState<Decision['suspend']>()

  const focusTitle = () => card.current?.closest('main')?.querySelector('h1')?.focus()

  const send = useMutation({
    mutationFn: decide,
    onMutate: () => onGone(false),
    onError: (error) => {
      if ((error as { code?: string }).code !== 'not_found') return
      focusTitle()
      onGone(true)
      void client.invalidateQueries({ queryKey: casesKey })
    },
    onSuccess: () => {
      focusTitle()
      client.setQueryData<Cases>(casesKey, (list) => list && without(list))
      void client.invalidateQueries({ queryKey: casesKey })
      onDone()
    },
  })

  return (
    <>
      {asking ? (
        <AskFirst
          question={questions[asking].question}
          action={questions[asking].confirm}
          busy={asking === 'suspend' && !length}
          pending={send.isPending}
          onCancel={() => {
            send.reset()
            setCancelled(asking)
            setAsking(undefined)
          }}
          onConfirm={() => send.mutate(asking === 'suspend' ? { action: 'remove', suspend: length } : { action: asking })}
        >
          {asking === 'suspend' &&
            (['week', 'forever'] as const).map((option) => (
              <label key={option} className={styles.choice}>
                <input type="radio" name={`${id}-length`} checked={length === option} onChange={() => setLength(option)} />
                {t.moderation.lengths[option]}
              </label>
            ))}
        </AskFirst>
      ) : (
        <div className={styles.actions}>
          {(['keep', 'remove', 'suspend'] as const).map((action) => (
            <Button
              key={action}
              variant="quiet"
              autoFocus={cancelled === action}
              onClick={() => {
                setLength(undefined)
                setAsking(action)
              }}
            >
              {questions[action].button}
            </Button>
          ))}
        </div>
      )}
      <p role="alert" className={styles.error}>
        {(send.error as { code?: string } | null)?.code !== 'not_found' && errorText(t, send.error)}
      </p>
    </>
  )
}
