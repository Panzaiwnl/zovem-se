import { errorText, type Texts } from '../../i18n'

/** The message for a failed action in the feed, where "not found" means the post went away. */
export const feedError = (t: Texts, error: unknown) =>
  (error as { code?: string } | null)?.code === 'not_found' ? t.feed.gone : errorText(t, error)
