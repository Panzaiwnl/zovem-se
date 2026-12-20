import type { Card } from '../../api/decks'

/**
 * A card that explains how a letter sounds. Its voice reads an example word,
 * never the letter, so the word has to be shown apart from the letter:
 * otherwise "R" next to the sound of "Rio" looks like the R is "rio".
 */
export interface Sound {
  /** How the letter sounds, without the example. */
  explanation: string
  example: {
    word: string
    /** What the word means, when it is not a name. */
    meaning?: string
    /** The word split around the letter, when the letter is found in it. */
    parts?: [before: string, letter: string, after: string]
  }
}

// "Ex.:" in Portuguese, "Ej.:" in Spanish, "Npr." in Croatian, "e.g." in English, "Es.:" in Italian, "例：" in Japanese.
const exampleMark = /\s*(?:\b(?:Ex\.(?:\s?:)?|Ej\.:?|Es\.:?|Npr\.:?|e\.g\.)\s+|例[：:]\s*)/

/** Decks of letters: the alphabet, and the two alphabets of Japanese. */
export const letterDecks = ['alfabeto', 'hiragana', 'katakana']

/** A kana card's front, "あ a": the Japanese letter and how it is written in Latin letters. */
export function kanaOf(front: string): { kana: string; latin: string } | null {
  const [, kana, latin] = /^([\p{Script=Hiragana}\p{Script=Katakana}]+)\s+([a-z]+)$/u.exec(front) ?? []
  return kana ? { kana, latin } : null
}

/** Null for any card that is not about a sound. */
export function soundOf(card: Pick<Card, 'front' | 'translation' | 'speak_text'>): Sound | null {
  if (!card.speak_text) return null
  const at = card.translation.search(exampleMark)
  if (at < 0) return null
  const explanation = card.translation.slice(0, at).trim()
  const tail = card.translation.slice(at).replace(exampleMark, '').trim()
  const [, word = tail, meaning] = /^(.+?)(?:\s*\((.+)\))?$/.exec(tail) ?? []
  return { explanation, example: { word, meaning, parts: findLetter(card.front, word) } }
}

/** Words of a front that say where the letter is, or how long it is: "T no meio", "Ing no fim", "A longo". */
const notLetters = new Set(['inicial', 'initial', 'final', 'no', 'meio', 'fim', 'longo'])

/** Finds the letter of `front` ("R inicial", "Ge, gi", "Nj nj") inside the example word. */
export function findLetter(front: string, word: string): [string, string, string] | undefined {
  const where = /\binicial\b|\binitial\b/i.test(front) ? 'start' : /\b(?:final|fim)\b/i.test(front) ? 'end' : 'anywhere'
  const lowerWord = word.toLocaleLowerCase()
  const letters = front
    .toLocaleLowerCase()
    .split(/[\s,]+/)
    .filter((l) => l && !notLetters.has(l))
    .sort((a, b) => b.length - a.length)
  for (const letter of letters) {
    const index =
      where === 'start'
        ? lowerWord.startsWith(letter) ? 0 : -1
        : where === 'end'
          ? lowerWord.endsWith(letter) ? word.length - letter.length : -1
          : lowerWord.indexOf(letter)
    if (index >= 0) return [word.slice(0, index), word.slice(index, index + letter.length), word.slice(index + letter.length)]
  }
  return undefined
}
