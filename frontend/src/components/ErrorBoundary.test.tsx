import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { expectErrors } from '../test/expectErrors'
import { ErrorBoundary } from './ErrorBoundary'

function Broken(): never {
  throw new Error('broken')
}

test('what breaks is replaced, what is around it stays, and another page gets its chance', () => {
  expectErrors()
  const page = (path: string, broken: boolean) => (
    <>
      <p>around</p>
      <ErrorBoundary resetKey={path} fallback={<p>sorry</p>}>
        {broken ? <Broken /> : <p>fine</p>}
      </ErrorBoundary>
    </>
  )
  const { rerender } = render(page('/a', true))
  expect(screen.getByText('sorry')).toBeInTheDocument()
  expect(screen.getByText('around')).toBeInTheDocument()

  rerender(page('/a', false))
  expect(screen.getByText('sorry')).toBeInTheDocument()
  rerender(page('/b', false))
  expect(screen.getByText('fine')).toBeInTheDocument()
})
