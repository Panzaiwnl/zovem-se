export type City = 'zagreb' | 'rio' | 'buenos-aires'

/** Where the language of a course is spoken the way we teach it. */
export function cityOf(language: string | undefined): City {
  if (language?.startsWith('pt')) return 'rio'
  if (language?.startsWith('es')) return 'buenos-aires'
  return 'zagreb'
}
