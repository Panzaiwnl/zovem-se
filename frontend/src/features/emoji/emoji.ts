/** Finds, tones and remembers the emoji of the picker. The data comes from tools/emoji. */

export interface Emoji {
  char: string
  name: string
  /** The name and the other words, ready to be searched. */
  words: string
  toned: boolean
}

/** Between the emoji of a person and what follows it. The first one is the yellow of the drawings. */
export const tones = ['', '🏻', '🏼', '🏽', '🏾', '🏿']

/** Every person in the emoji gets the tone. The script in tools/emoji marks the ones it works for. */
export const withTone = (char: string, tone: string) => (tone ? char.replace(/(\p{Emoji_Modifier_Base})\uFE0F?/gu, `$1${tone}`) : char)

/** Without capitals or accents, so that "cafe" finds "café". */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')

const files = import.meta.glob<string[][]>('./data/*.json', { import: 'default' })

/** The emoji of each group, with their names in a language of the interface. */
export async function loadEmoji(language: string): Promise<Emoji[][]> {
  const [list, names] = await Promise.all([files['./data/list.json'](), files[`./data/${language}.json`]()])
  return list.map((group, g) =>
    group.map((entry, i) => {
      const words = names[g][i].split('|')
      const toned = entry.startsWith('+')
      return { char: toned ? entry.slice(1) : entry, name: words[0], words: ` ${plain(words.join(' '))}`, toned }
    }),
  )
}

const maxFound = 100

/** The emoji with all the words typed. The ones whose name starts with them come first. */
export function findEmoji(groups: Emoji[][], typed: string): Emoji[] {
  const words = plain(typed).split(/\s+/).filter(Boolean)
  // Japanese has no spaces between words.
  const found = groups.flat().filter((emoji) => words.every((word) => emoji.words.includes(/^[\x20-\x7e]/.test(word) ? ` ${word}` : word)))
  const first = (emoji: Emoji) => (emoji.words.startsWith(` ${words.join(' ')}`) ? 0 : 1)
  return found.sort((a, b) => first(a) - first(b)).slice(0, maxFound)
}

/** The flags of countries, and of England, Scotland and Wales. Windows has no drawing for them. */
export const isPlaceFlag = (char: string) => /^(\p{Regional_Indicator}|🏴\u{E0067})/u.test(char)

let drawn: boolean | undefined

/** Whether this device draws the flags of countries, instead of two letters. */
export function drawsPlaceFlags(): boolean {
  if (drawn !== undefined) return drawn
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 24
  const context = canvas.getContext?.('2d', { willReadFrequently: true })
  if (!context) return (drawn = true)
  context.font = '20px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'
  context.textBaseline = 'top'
  context.fillStyle = '#000'
  context.fillText('🇧🇷', 0, 0)
  const { data } = context.getImageData(0, 0, 24, 24)
  // Letters come out black. A flag has colors.
  drawn = data.some((_, i) => i % 4 === 0 && Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 60)
  return drawn
}

const storageKey = 'zovemse.emoji'
const maxRecent = 32

interface Kept {
  recent: string[]
  tone: string
}

/** The last emoji used and the tone chosen, remembered on this device. */
export function keptEmoji(): Kept {
  try {
    const kept = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return {
      recent: Array.isArray(kept?.recent) ? kept.recent.filter((char: unknown) => typeof char === 'string').slice(0, maxRecent) : [],
      tone: tones.includes(kept?.tone) ? kept.tone : '',
    }
  } catch {
    return { recent: [], tone: '' }
  }
}

export function keepEmoji(changes: Partial<Kept>) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...keptEmoji(), ...changes }))
  } catch {
    // No room or not allowed: they are forgotten on the next visit.
  }
}

export const addRecent = (recent: string[], char: string) => [char, ...recent.filter((other) => other !== char)].slice(0, maxRecent)
