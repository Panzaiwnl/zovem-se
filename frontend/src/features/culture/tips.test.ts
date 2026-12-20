import { expect, test } from 'vitest'
import { tipsOf } from './tips'

test('every course has six short tips, each with a title', () => {
  for (const course of ['pt-hr', 'pt-es', 'pt-it', 'pt-en', 'pt-ja', 'pt-fr', 'fr-pt', 'hr-pt', 'hr-ja', 'ja-pt', 'es-pt', 'it-pt', 'en-pt']) {
    const tips = tipsOf(course)
    expect(tips).toHaveLength(6)
    for (const tip of tips) {
      expect(tip.title.length).toBeGreaterThan(2)
      // At most two sentences, like the notes of the cards. Japanese ends them with 。
      expect(tip.text.match(/[.!?](\s|$)|。/g)!.length).toBeLessThanOrEqual(2)
    }
  }
  expect(tipsOf('xx-yy')).toEqual([])
})
