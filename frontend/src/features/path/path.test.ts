import { expect, test } from 'vitest'
import { seasons } from '../story/story'
import { hasIcon } from '../../components/Icon'

const contents = import.meta.glob('../../../../backend/db/content/*.txt', { query: '?raw', import: 'default', eager: true })

/** What each official deck is about, by course. */
const situations = Object.entries(contents)
  .filter(([file]) => /[a-z]{2}-[a-z]{2}\.txt$/.test(file))
  .map(([file, text]) => ({
    course: file.split('/').at(-1)!.replace('.txt', ''),
    situations: [...String(text).matchAll(/^#[^|]*\|([^|]*)\|/gm)].map((m) => m[1].trim()),
  }))

// Japanese starts with the basics only, for now.
const startingOut = /-ja$|^ja-/

test('every official deck has its own drawing on the path', () => {
  expect(situations).toHaveLength(11)
  for (const { course, situations: all } of situations) {
    // The ten of every course, the practical ones and, in Italian, the story.
    expect(all.length).toBeGreaterThanOrEqual(startingOut.test(course) ? 6 : 18)
    expect(new Set(all).size).toBe(all.length)
    expect(all.filter((situation) => !hasIcon(situation))).toEqual([])
  }
})

test('every episode is reached from a stop of the path', () => {
  for (const season of seasons) {
    for (const code of season.courses) {
      const stops = situations.find((s) => s.course === code)!.situations
      for (const episode of season.episodes) expect(stops).toContain(episode.situation)
    }
  }
})
