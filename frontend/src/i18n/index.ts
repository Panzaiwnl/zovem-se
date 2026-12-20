import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { hr } from './hr'
import { it } from './it'
import { ja } from './ja'
import { pt, type Texts } from './pt'

export type { Texts }

const byLanguage: Record<string, Texts> = { pt, hr, es, it, en, ja, fr }

/** Texts for a language tag such as "es-AR", or Portuguese if we have none. */
export function textsFor(language: string): Texts {
  return byLanguage[language.slice(0, 2).toLowerCase()] ?? pt
}

/** The message for an error, in the interface language. */
export function errorText(t: Texts, error: unknown): string | undefined {
  if (!error) return undefined
  const { code, message } = error as { code?: string; message?: string }
  return t.errors[code ?? 'unknown'] ?? message ?? t.errors.unknown
}
