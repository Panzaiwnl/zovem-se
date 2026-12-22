import { expect, test } from 'vitest'
import { missingIn } from './password'

// The server has the same cases in common_test.go.
test.each([
  ['', ['length', 'upper', 'lower', 'number', 'symbol']],
  ['senha-segura', ['upper', 'number']],
  ['SENHA-SEGURA1', ['lower']],
  ['Senhasegura1', ['symbol']],
  ['Senha-segura', ['number']],
  // A space is not a symbol, and an accent does not make one.
  ['Sénhã segura 1', ['symbol']],
  // Counted as people do: a drawing is one character.
  ['Aa1!😀😀😀', ['length']],
  ['Senha-segura1', []],
  ['Água_viva9', []],
])('%s misses %j', (password, missing) => {
  expect(missingIn(password)).toEqual(missing)
})
