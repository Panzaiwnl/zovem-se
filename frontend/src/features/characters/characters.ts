import duoGreeting from '../../assets/characters/duo-greeting.webp'
import duoHighFive from '../../assets/characters/duo-high-five.webp'
import julianTalking from '../../assets/characters/julian-talking.webp'
import julianWelcome from '../../assets/characters/julian-welcome.webp'
import katThinking from '../../assets/characters/kat-thinking.webp'
import katThumbsUp from '../../assets/characters/kat-thumbs-up.webp'

export type CharacterId = 'julian' | 'kat'

export const characterStates = [
  'idle',
  'greeting',
  'talking',
  'listening',
  'thinking',
  'smiling',
  'laughing',
  'surprised',
  'correct',
  'incorrect',
  'high_five',
  'walking',
  'goodbye',
] as const

export type CharacterState = (typeof characterStates)[number]

export interface Pose {
  image: string
  width: number
  height: number
}

/** Poses drawn so far. Any other state shows the idle one. */
export type Poses = Partial<Record<CharacterState, Pose>> & { idle: Pose }

const welcome: Pose = { image: julianWelcome, width: 478, height: 1216 }
const thinking: Pose = { image: katThinking, width: 426, height: 1184 }
const waving: Pose = { image: duoGreeting, width: 864, height: 1227 }

export const characters: Record<CharacterId, { name: string; poses: Poses }> = {
  julian: {
    name: 'Julian',
    poses: {
      idle: welcome,
      talking: { image: julianTalking, width: 560, height: 1224 },
    },
  },
  kat: {
    name: 'Kat',
    poses: {
      idle: { image: katThumbsUp, width: 446, height: 1195 },
      listening: thinking,
      thinking,
      incorrect: thinking,
    },
  },
}

/** Drawn together: Julian on the left and Kat on the right. */
export const duoPoses: Poses = {
  idle: waving,
  high_five: { image: duoHighFive, width: 1098, height: 1219 },
}

/** Kat speaks Croatian. Julian speaks everything else. */
export const speakerOf = (language: string | undefined): CharacterId => (language?.startsWith('hr') ? 'kat' : 'julian')
