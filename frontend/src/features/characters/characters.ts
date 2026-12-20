export type CharacterId = 'julian' | 'kat' | 'maggie' | 'facundo' | 'archie' | 'kimiko' | 'remy'

export const characters: Record<CharacterId, { name: string }> = {
  julian: { name: 'Julian' },
  kat: { name: 'Kat' },
  maggie: { name: 'Maggie' },
  facundo: { name: 'Facundo' },
  archie: { name: 'Archie' },
  kimiko: { name: 'Kimiko' },
  remy: { name: 'Rémy' },
}

/** Who says the cards: Kat speaks Croatian, Maggie Italian, Facundo Spanish, Archie English, Kimiko Japanese, Rémy French, Julian everything else. */
export function speakerOf(language: string | undefined): CharacterId {
  if (language?.startsWith('hr')) return 'kat'
  if (language?.startsWith('it')) return 'maggie'
  if (language?.startsWith('es')) return 'facundo'
  if (language?.startsWith('en')) return 'archie'
  if (language?.startsWith('ja')) return 'kimiko'
  if (language?.startsWith('fr')) return 'remy'
  return 'julian'
}
