import { useTexts } from '../courses/CourseProvider'
import { AskFirst } from '../friends/AskFirst'

/** Before the first post or reply: who will see it, and the minimum age. */
export function FirstTime({ disabled, onCancel, onConfirm }: { disabled?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const t = useTexts()
  return <AskFirst question={t.feed.firstTime} action={t.feed.agree} busy={disabled} onCancel={onCancel} onConfirm={onConfirm} />
}
