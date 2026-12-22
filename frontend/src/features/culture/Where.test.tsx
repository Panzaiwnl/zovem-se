import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { expectErrors } from '../../test/expectErrors'
import { CourseProvider } from '../courses/CourseProvider'
import { Where } from './Where'

// What happens to who has the site open while a new version takes the place of the old files.
vi.mock('./CountryMap', () => {
  throw new Error('the file is gone')
})

test('the page goes on without the map when its file does not come', async () => {
  const errors = expectErrors()
  localStorage.setItem('zovemse.course', 'pt-hr')
  // A visitor, and no list of courses.
  vi.stubGlobal('fetch', async (url: string) => new Response('{"courses":[]}', { status: url === '/api/me' ? 401 : 200 }))
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CourseProvider>
        <p>The rest of the page</p>
        <Where />
      </CourseProvider>
    </QueryClientProvider>,
  )
  await waitFor(() => expect(errors).toHaveBeenCalled())
  expect(screen.getByText('The rest of the page')).toBeInTheDocument()
  expect(screen.getByText('Croácia')).toBeInTheDocument()
})
