import type { Season } from '../types'
import { aPresto } from './marseille-a-presto'
import { calanques } from './marseille-calanques'
import { comida } from './marseille-comida'
import { cumprimentos } from './marseille-cumprimentos'
import { futebol } from './marseille-futebol'
import { futuro } from './marseille-futuro'
import { girias } from './marseille-girias'
import { ilMercato } from './marseille-il-mercato'
import { infancia } from './marseille-infancia'
import { lugar } from './marseille-lugar'
import { numeros } from './marseille-numeros'
import { passado } from './marseille-passado'
import { prato } from './marseille-prato'
import { receita } from './marseille-receita'
import { serEstar } from './marseille-ser-estar'
import { transporte } from './marseille-transporte'
import { unCaffe } from './marseille-un-caffe'
import { verbos } from './marseille-verbos'

/**
 * "Uma semana em Marselha": Julian gets lost in the old port and Rémy, who
 * cooks in his own small bistro, helps him. Each teaches the other his
 * language. One episode for each deck, in the order of the path. The deck of
 * sounds, which comes first, has none.
 */
export const marseille: Season = {
  id: 'marseille',
  title: { 'pt-BR': 'Uma semana em Marselha', 'fr-FR': 'Une semaine à Marseille' },
  courses: ['pt-fr', 'fr-pt'],
  // Also for who learns the Portuguese of Rio: the story happens in Marseille.
  city: 'marseille',
  progressByCourse: true,
  episodes: [cumprimentos, serEstar, ilMercato, numeros, unCaffe, comida, verbos, receita, prato, lugar, transporte, futebol, girias, calanques, passado, infancia, futuro, aPresto],
}
