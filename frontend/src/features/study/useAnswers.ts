import { useCallback, useEffect, useRef, useState } from 'react'
import { type Grade, type Review, type ReviewResult, sendReviews } from '../../api/study'

/**
 * Sends answers in the background, in order, so the next card never waits.
 * What fails stays in line and goes along with the next answer or a retry.
 */
export function useAnswers(onSaved: (results: ReviewResult[]) => void) {
  const outbox = useRef<Review[]>([])
  const sending = useRef(false)
  const saved = useRef(onSaved)
  saved.current = onSaved
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle')

  const flush = useCallback(async () => {
    if (sending.current || outbox.current.length === 0) return
    sending.current = true
    setStatus('saving')
    try {
      while (outbox.current.length > 0) {
        const batch = [...outbox.current]
        const results = await sendReviews(batch)
        outbox.current = outbox.current.slice(batch.length)
        saved.current(results)
      }
      setStatus('idle')
    } catch {
      setStatus('failed')
    } finally {
      sending.current = false
    }
  }, [])

  const answer = useCallback(
    (cardId: string, grade: Grade) => {
      outbox.current.push({
        id: crypto.randomUUID(),
        card_id: cardId,
        grade,
        client_time: new Date().toISOString(),
      })
      void flush()
    },
    [flush],
  )

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (outbox.current.length > 0) event.preventDefault()
    }
    const retry = () => void flush()
    window.addEventListener('beforeunload', warn)
    window.addEventListener('online', retry)
    return () => {
      window.removeEventListener('beforeunload', warn)
      window.removeEventListener('online', retry)
    }
  }, [flush])

  return { answer, status, retry: flush }
}
