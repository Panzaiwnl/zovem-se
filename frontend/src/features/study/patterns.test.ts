import enPt from '../../../../backend/db/content/en-pt.txt?raw'
import esPt from '../../../../backend/db/content/es-pt.txt?raw'
import frPt from '../../../../backend/db/content/fr-pt.txt?raw'
import hrJa from '../../../../backend/db/content/hr-ja.txt?raw'
import hrPt from '../../../../backend/db/content/hr-pt.txt?raw'
import itPt from '../../../../backend/db/content/it-pt.txt?raw'
import jaPt from '../../../../backend/db/content/ja-pt.txt?raw'
import ptEn from '../../../../backend/db/content/pt-en.txt?raw'
import ptEs from '../../../../backend/db/content/pt-es.txt?raw'
import ptFr from '../../../../backend/db/content/pt-fr.txt?raw'
import ptHr from '../../../../backend/db/content/pt-hr.txt?raw'
import ptIt from '../../../../backend/db/content/pt-it.txt?raw'
import ptJa from '../../../../backend/db/content/pt-ja.txt?raw'
import { describe, expect, it } from 'vitest'
import { patternsByCourse } from './patterns'

const files: Record<string, string> = {
  'en-pt': enPt,
  'es-pt': esPt,
  'fr-pt': frPt,
  'hr-ja': hrJa,
  'hr-pt': hrPt,
  'it-pt': itPt,
  'ja-pt': jaPt,
  'pt-en': ptEn,
  'pt-es': ptEs,
  'pt-fr': ptFr,
  'pt-hr': ptHr,
  'pt-it': ptIt,
  'pt-ja': ptJa,
}

function frontsOf(raw: string): Set<string> {
  const fronts = new Set<string>()
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('@') || trimmed.startsWith('#')) continue
    const front = trimmed.split('|')[0]?.trim()
    if (front) fronts.add(front)
  }
  return fronts
}

describe('sentence patterns', () => {
  const courses = Object.keys(files).sort()

  it('covers every official course', () => {
    expect(Object.keys(patternsByCourse).sort()).toEqual(courses)
  })

  for (const course of courses) {
    it(`matches real cards and valid highlights in ${course}`, () => {
      const fronts = frontsOf(files[course])
      const entries = Object.entries(patternsByCourse[course] ?? {})
      expect(entries.length).toBeGreaterThanOrEqual(6)
      for (const [front, pattern] of entries) {
        expect(fronts.has(front), `${course}: missing card "${front}"`).toBe(true)
        expect(pattern.variants.length).toBeGreaterThanOrEqual(3)
        for (const variant of pattern.variants) {
          expect(variant.highlight.length).toBeGreaterThan(0)
          expect(
            variant.text.toLocaleLowerCase().includes(variant.highlight.toLocaleLowerCase()),
            `${course} / "${front}" (${variant.form}): highlight "${variant.highlight}" not found in "${variant.text}"`,
          ).toBe(true)
        }
      }
    })
  }
})
