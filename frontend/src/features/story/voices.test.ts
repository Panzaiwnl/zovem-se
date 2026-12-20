import { expect, test } from 'vitest'
import type { CharacterId } from '../characters/characters'
import { inLanguage, seasonOf, stepsFor } from './story'
import { type RecordedLine, recordingOf } from './voices'

/** The courses whose first three episodes have a voice, with the language learned and the one of whoever studies. */
const recorded = {
  'pt-hr': ['hr', 'pt-BR'],
  'pt-es': ['es-AR', 'pt-BR'],
  'pt-it': ['it', 'pt-BR'],
  'pt-en': ['en-GB', 'pt-BR'],
  'pt-ja': ['ja', 'pt-BR'],
  'hr-ja': ['ja', 'hr'],
  'hr-pt': ['pt-BR', 'hr'],
  'it-pt': ['pt-BR', 'it'],
  'ja-pt': ['pt-BR', 'ja'],
  'pt-fr': ['fr-FR', 'pt-BR'],
  'fr-pt': ['pt-BR', 'fr-FR'],
}
const episodes = 3

/** Everything said in them, once for each character. */
async function linesSaid() {
  const said = new Map<string, RecordedLine>()
  for (const [course, [language, base]] of Object.entries(recorded)) {
    for (const step of seasonOf(course)!.episodes.slice(0, episodes).flatMap((episode) => stepsFor(episode, course, true))) {
      if (step.type !== 'line' && step.type !== 'choice') continue
      // Said in the language of whoever studies: the page has no sound for it.
      if (step.type === 'line' ? step.spoken === base : step.textIn === 'base') continue
      const text = inLanguage(step.text, language)
      const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 12)
      said.set(`${step.speaker} ${text}`, { who: step.speaker, text, file: `${step.speaker}-${language.slice(0, 2)}-${hash}.mp3` })
    }
  }
  return [...said.values()]
}

// A line changed? `npx vitest run voices -u` writes the list again, and then
// tools/voice/story.py records what is missing.
test('the list to record has every line of the episodes with a voice', async () => {
  await expect(`${JSON.stringify(await linesSaid(), null, 2)}\n`).toMatchFileSnapshot('./content/voices.json')
})

test('every line of these episodes was recorded', async () => {
  const lines = await linesSaid()
  const files = Object.keys(import.meta.glob('../../assets/voices/story/*.mp3')).map((f) => f.split('/').at(-1))
  expect(files.sort()).toEqual(lines.map((l) => l.file).sort())
  for (const { who, text } of lines) expect(recordingOf(who as CharacterId, text), text).toBeTruthy()
})
