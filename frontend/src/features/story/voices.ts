import type { CharacterId } from '../characters/characters'
import lines from './content/voices.json'

/** A line of the story recorded by tools/voice/story.py. The list is written by voices.test.ts. */
export interface RecordedLine {
  who: string
  text: string
  file: string
}

const files = import.meta.glob<string>('../../assets/voices/story/*.mp3', { query: '?url', import: 'default', eager: true })

/** Where the recording of a line is. Undefined in the episodes not recorded yet. */
export function recordingOf(who: CharacterId, text: string): string | undefined {
  const line = (lines as RecordedLine[]).find((l) => l.who === who && l.text === text)
  return line && files[`../../assets/voices/story/${line.file}`]
}
