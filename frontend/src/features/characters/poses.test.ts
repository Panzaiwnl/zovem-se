import { expect, test } from 'vitest'
import type { CharacterId } from './characters'
import { poseFor, poseOf, poses } from './poses'

test('every character has a drawing of each pose', () => {
  const everyone: CharacterId[] = ['julian', 'kat', 'maggie', 'facundo', 'archie', 'kimiko', 'remy']
  for (const who of everyone) for (const pose of poses) expect(poseOf(who, pose), `${who} ${pose}`).toBeTruthy()
})

test('a deck about food shows somebody eating, and any other somebody talking', () => {
  expect(poseFor('comida')).toBe('comer')
  expect(poseFor('cumprimentos')).toBe('falar')
  expect(poseFor(undefined)).toBe('falar')
})
