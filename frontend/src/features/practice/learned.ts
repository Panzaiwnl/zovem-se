/** The cards already learned in lessons still going on, by deck. Kept on this device for each account. */
type Learned = Record<string, string[]>

const keyOf = (user: string) => `zovemse.lesson.${user}`

function load(user: string): Learned {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(user)) ?? '{}')
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    return {}
  }
}

function save(user: string, learned: Learned) {
  try {
    localStorage.setItem(keyOf(user), JSON.stringify(learned))
  } catch {
    // No room or not allowed: the lesson goes on, and starts over on the next visit.
  }
}

export function learnedIn(user: string, deck: string): string[] {
  const cards = load(user)[deck]
  return Array.isArray(cards) ? cards : []
}

export const learn = (user: string, deck: string, cards: string[]) =>
  save(user, { ...load(user), [deck]: [...new Set([...learnedIn(user, deck), ...cards])] })

/** Once the lesson is over, or to take it again from the start. */
export function forgetLesson(user: string, deck: string) {
  const { [deck]: _, ...rest } = load(user)
  save(user, rest)
}
