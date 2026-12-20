import type { CharacterId } from './characters'

/** What a character does beside an exercise, from the waist up. Named as the files in assets/poses. */
export const poses = ['falar', 'ouvindo', 'duvida', 'acerto', 'erro', 'incentivo', 'comemoracao', 'comer', 'beber', 'trabalhar', 'viajar', 'estudar'] as const

export type Pose = (typeof poses)[number]

const files = import.meta.glob<string>('../../assets/poses/*.webp', { query: '?url', import: 'default', eager: true })

/** The address of a drawing. Only the ones shown are ever downloaded. */
export const poseOf = (who: CharacterId, pose: Pose) => files[`../../assets/poses/${who}-${pose}.webp`]

const doing: Record<string, Pose> = {
  comida: 'comer',
  il_mercato: 'comer',
  bar: 'beber',
  un_caffe: 'beber',
  aperitivo: 'beber',
  trabalho: 'trabalhar',
  transporte: 'viajar',
  hospedagem: 'viajar',
  receita: 'trabalhar',
  calanques: 'viajar',
  basicos: 'estudar',
}

/** What fits the subject of a deck, while its new phrases are shown. */
export const poseFor = (situation: string | undefined): Pose => doing[situation ?? ''] ?? 'falar'
