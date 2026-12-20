import enPt from '../../../../backend/db/content/en-pt.txt?raw'
import esPt from '../../../../backend/db/content/es-pt.txt?raw'
import hrPt from '../../../../backend/db/content/hr-pt.txt?raw'
import ptEn from '../../../../backend/db/content/pt-en.txt?raw'
import ptEs from '../../../../backend/db/content/pt-es.txt?raw'
import ptJa from '../../../../backend/db/content/pt-ja.txt?raw'
import jaPt from '../../../../backend/db/content/ja-pt.txt?raw'
import hrJa from '../../../../backend/db/content/hr-ja.txt?raw'
import ptFr from '../../../../backend/db/content/pt-fr.txt?raw'
import frPt from '../../../../backend/db/content/fr-pt.txt?raw'
import ptHr from '../../../../backend/db/content/pt-hr.txt?raw'
import { describe, expect, it } from 'vitest'
import { findLetter, letterDecks, soundOf } from './sound'

const files: Record<string, string> = { 'en-pt': enPt, 'es-pt': esPt, 'hr-pt': hrPt, 'pt-en': ptEn, 'pt-es': ptEs, 'pt-hr': ptHr, 'pt-ja': ptJa, 'hr-ja': hrJa, 'ja-pt': jaPt, 'pt-fr': ptFr, 'fr-pt': frPt }

/** The official cards of every deck about sounds, from the files the server loads. */
function soundCards() {
  const cards: { file: string; front: string; translation: string; speak_text: string }[] = []
  for (const [file, text] of Object.entries(files)) {
    let isSoundDeck = false
    for (const line of text.split('\n')) {
      if (line.startsWith('#')) isSoundDeck = letterDecks.includes(line.split('|')[1]?.trim())
      else if (isSoundDeck && line.includes('|')) {
        const columns = line.split('|').map((c) => c.trim())
        cards.push({ file, front: columns[0], translation: columns[2], speak_text: columns[6] })
      }
    }
  }
  return cards
}

describe('soundOf', () => {
  it('splits the example from the explanation', () => {
    expect(soundOf({ front: 'Ć ć', translation: 'Como o "ti" carioca de "tia". Ex.: kuća (casa)', speak_text: 'kuća' })).toEqual({
      explanation: 'Como o "ti" carioca de "tia".',
      example: { word: 'kuća', meaning: 'casa', parts: ['ku', 'ć', 'a'] },
    })
  })

  it('leaves out phrases and abbreviations', () => {
    expect(soundOf({ front: 'Bok', translation: 'Oi / Tchau', speak_text: null })).toBeNull()
    expect(soundOf({ front: 'blz', translation: 'Beleza', speak_text: 'beleza' })).toBeNull()
  })

  it('finds the letter where the front says it is', () => {
    expect(findLetter('R inicial', 'Rio')).toEqual(['', 'R', 'io'])
    expect(findLetter('S final', 'mais')).toEqual(['mai', 's', ''])
    expect(findLetter('Ge, gi', 'gente')).toEqual(['', 'ge', 'nte'])
    expect(findLetter('Nj nj', 'konj')).toEqual(['ko', 'nj', ''])
    expect(findLetter('Ing no fim', 'nothing')).toEqual(['noth', 'ing', ''])
    expect(findLetter('T no meio', 'water')).toEqual(['wa', 't', 'er'])
  })

  it.each(soundCards())('shows the example of $front ($file) apart from the letter', (card) => {
    const sound = soundOf(card)
    // The voice may need a stop after a short Japanese word to say it right.
    expect(sound?.example.word).toBe(card.speak_text.replace(/[。、]$/, ''))
    expect(sound?.example.parts).toBeDefined()
    expect(sound?.explanation).not.toMatch(/Ex\.|Ej\.|Npr\.|e\.g\./)
  })
})
