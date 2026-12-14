import caffe from '../../../assets/scenes/torino-caffe.webp'
import piazzaCastello from '../../../assets/scenes/torino-piazza-castello.webp'
import strettaDiMano from '../../../assets/scenes/torino-stretta-di-mano.webp'
import type { CharacterId } from '../../characters/characters'
import type { InteractionState } from '../../characters/interactions'
import type { Choice, Episode, Line, Localized, Narration, Option, Picture, Season, Step } from '../types'
import source from './torino-maggie.story.json'

/**
 * "Um encontro em Turim", as delivered in torino-maggie.story.json. A draft:
 * native speakers still have to review the Italian and the Portuguese.
 *
 * Both courses see the same scenes. Julian tells them to whoever learns
 * Italian and Maggie to whoever learns Portuguese, each with their own
 * questions. The ids of the routes in the file never change places.
 */
const routes = {
  'pt-BR_to_it': { course: 'pt-it', base: 'pt-BR', target: 'it' },
  'it_to_pt-BR': { course: 'it-pt', base: 'it', target: 'pt-BR' },
} as const

type Route = keyof typeof routes
type Language = 'it' | 'pt-BR'

interface SourceLine {
  id: string
  speaker: string
  spokenLocale: string
  text: Record<Language, string>
  animation: string
}

interface SourceExercise {
  id: string
  promptLocale: string
  answerLocale: string
  options: string[]
  correctIndex: number
  lineId: string
}

interface SourceEpisode {
  id: string
  order: number
  slug: string
  title: Record<Language, string>
  location: string
  sceneAnimation: string
  narration: Record<Route, { character: string; text: string }>
  dialogue: SourceLine[]
  exercises: Record<Route, SourceExercise[]>
  vocabularyLineIds: string[]
}

const speakers: Record<string, CharacterId> = { julian: 'julian', maggie: 'maggie' }

/** The drawings of Julian and Maggie that the file names. */
const drawn: Record<string, InteractionState> = {
  greeting: 'greeting',
  conversation: 'conversation',
  walking: 'walking',
  coffee: 'coffee',
  learning: 'learning',
  high_five: 'high_five',
}

/** The episodes whose place was drawn. The others open over the photo of the city. */
const pictures: Record<string, Picture> = {
  'torino-01': { image: piazzaCastello, from: 4 },
  // Low enough to see the hands above the words.
  'torino-02': { image: strettaDiMano, from: 35 },
  'torino-03': { image: caffe, from: 4 },
}

function speaker(id: string): CharacterId {
  const found = speakers[id]
  if (!found) throw new Error(`torino: unknown speaker ${id}`)
  return found
}

/** How each course asks to say a line in the other language. */
const prompt: Localized = { 'pt-BR': 'Como se diz isso em italiano?', it: 'Come si dice in portoghese?' }

/** Why a wrong option is wrong: what it really means, in the language of whoever studies. */
const meaning = (line: SourceLine): Localized => ({
  'pt-BR': `“${line.text.it}” quer dizer “${line.text['pt-BR']}”.`,
  it: `“${line.text['pt-BR']}” vuol dire “${line.text.it}”.`,
})

function question(episode: SourceEpisode, route: Route, exercise: SourceExercise): Choice {
  const { course, base, target } = routes[route]
  if (exercise.promptLocale !== base || exercise.answerLocale !== target) {
    throw new Error(`torino: ${exercise.id} does not go from ${base} to ${target}`)
  }
  const lineOf = (id: string) => {
    const line = episode.dialogue.find((l) => l.id === id)
    if (!line) throw new Error(`torino: ${exercise.id} points to no line ${id}`)
    return line
  }
  const asked = lineOf(exercise.lineId)
  const options: Option[] = exercise.options.map((text, i) => {
    const line = episode.dialogue.find((l) => l.text[target] === text)
    if (!line) throw new Error(`torino: option "${text}" of ${exercise.id} is no line of the episode`)
    return i === exercise.correctIndex ? { text: line.text, right: true } : { text: line.text, why: meaning(line) }
  })
  if (!options[exercise.correctIndex] || options[exercise.correctIndex].text[target] !== asked.text[target]) {
    throw new Error(`torino: the right option of ${exercise.id} is not its line`)
  }
  return {
    type: 'choice',
    id: exercise.id,
    courses: [course],
    speaker: speaker(asked.speaker),
    text: asked.text,
    textIn: 'base',
    prompt,
    answerIn: 'target',
    options,
    cards: { [course]: [asked.text[target]] },
  }
}

function episodeOf(episode: SourceEpisode): Episode {
  const narration: Narration = {
    type: 'narration',
    id: 'narration',
    text: { 'pt-BR': episode.narration['pt-BR_to_it'].text, it: episode.narration['it_to_pt-BR'].text },
    narrator: {
      'pt-it': speaker(episode.narration['pt-BR_to_it'].character),
      'it-pt': speaker(episode.narration['it_to_pt-BR'].character),
    },
    interaction: episode.sceneAnimation === 'greeting' ? undefined : drawn[episode.sceneAnimation],
  }
  const lines: Line[] = episode.dialogue.map((line) => ({
    type: 'line',
    id: line.id,
    speaker: speaker(line.speaker),
    text: line.text,
    spoken: line.spokenLocale,
    // Talking is what they do anyway. Walking or having a coffee is not.
    interaction: line.animation === 'conversation' ? undefined : drawn[line.animation],
  }))
  const questions: Step[] = (Object.keys(routes) as Route[]).flatMap((route) =>
    episode.exercises[route].map((exercise) => question(episode, route, exercise)),
  )
  const fronts = (target: Language) =>
    episode.vocabularyLineIds.flatMap((id) => episode.dialogue.find((l) => l.id === id)?.text[target] ?? [])
  return {
    id: episode.id,
    number: episode.order,
    title: episode.title,
    place: episode.location,
    picture: pictures[episode.id],
    situation: episode.slug,
    vocabulary: { 'pt-it': fronts('it'), 'it-pt': fronts('pt-BR') },
    // The questions come after the scene, so that the answer is remembered, not copied.
    steps: [narration, ...lines, ...questions],
  }
}

export const torino: Season = {
  id: source.seasonId,
  title: source.title,
  courses: ['pt-it', 'it-pt'],
  // Also for who learns the Portuguese of Rio: the story happens in Turin, with its photo.
  city: 'torino',
  progressByCourse: true,
  episodes: (source.episodes as SourceEpisode[]).map(episodeOf).sort((a, b) => a.number - b.number),
}
