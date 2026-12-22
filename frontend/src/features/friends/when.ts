/** Midnight at the start of a day, to count days and not hours. */
const startOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

function day(at: string, language: string, now: Date, month: 'long' | 'short') {
  const date = new Date(at)
  // Rounded, because a day may have 23 or 25 hours. The clock of the server may be a little ahead.
  const ago = Math.max(0, Math.round((startOf(now) - startOf(date)) / 86_400_000))
  if (ago < 2) return new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(-ago, 'day')
  const year = date.getFullYear() === now.getFullYear() ? undefined : 'numeric'
  return new Intl.DateTimeFormat(language, { day: 'numeric', month, year }).format(date)
}

/** The day of a message: today, yesterday or the date. */
export const dayOf = (at: string, language: string, now = new Date()) => day(at, language, now, 'long')

/** When the last message came, in a few letters: the hour if it was today, or else the day. */
export function whenOf(at: string, language: string, now = new Date()) {
  const date = new Date(at)
  if (startOf(date) < startOf(now)) return day(at, language, now, 'short')
  return new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit' }).format(date)
}
