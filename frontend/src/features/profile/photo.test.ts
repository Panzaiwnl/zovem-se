import { expect, test } from 'vitest'
import { move, squareOf } from './photo'

const wide = { width: 4000, height: 3000 }
const middle = { x: 0.5, y: 0.5, zoom: 1 }

test('the crop starts with the largest square in the middle', () => {
  expect(squareOf(wide, middle)).toEqual({ left: 500, top: 0, side: 3000 })
  expect(squareOf(wide, { ...middle, zoom: 2 })).toEqual({ left: 1250, top: 750, side: 1500 })
})

test('the crop never leaves the picture', () => {
  expect(squareOf(wide, move(wide, middle, 10, 10))).toEqual({ left: 1000, top: 0, side: 3000 })
  expect(squareOf(wide, move(wide, middle, -10, -10))).toEqual({ left: 0, top: 0, side: 3000 })
  // Coming back from the border moves at once, however far the finger went.
  const edge = move(wide, middle, 10, 0)
  expect(squareOf(wide, move(wide, edge, -0.1, 0)).left).toBeCloseTo(700)
  // Zooming out near a border stays inside too.
  expect(squareOf(wide, { x: 0.95, y: 0.95, zoom: 1 })).toEqual({ left: 1000, top: 0, side: 3000 })
})
