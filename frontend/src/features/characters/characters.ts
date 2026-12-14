export type CharacterId = 'julian' | 'kat' | 'maggie'

export const characters: Record<CharacterId, { name: string }> = {
  julian: { name: 'Julian' },
  kat: { name: 'Kat' },
  maggie: { name: 'Maggie' },
}

/** Who says the cards: Kat speaks Croatian, Maggie Italian, Julian everything else. */
export function speakerOf(language: string | undefined): CharacterId {
  if (language?.startsWith('hr')) return 'kat'
  if (language?.startsWith('it')) return 'maggie'
  return 'julian'
}
