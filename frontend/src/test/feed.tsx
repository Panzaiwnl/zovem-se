import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { App } from '../App'
import type { Post } from '../api/feed'

/** A simulated server for the tests of the feed. */

export const settings = {
  course_code: 'pt-hr',
  show_profanity: false,
  theme: 'system',
  display_name: 'Ana',
  avatar: '',
  avatar_color: '',
  daily_goal: null,
  avatar_photo: null,
  username: 'ana_sp',
  username_changed_at: null,
  feed_accepted: true,
  country: '',
  bio: '',
  languages: [],
  interests: [],
}

export const me = (changes: object = {}) => ({ id: '1', email: 'ana@exemplo.com', settings, ...changes })

export const post = (id: string, body: string, changes: Partial<Post> = {}): Post => ({
  id,
  body,
  language: 'hr',
  topic: 'slang',
  swearing: false,
  created_at: new Date().toISOString(),
  author: { id: '2', username: 'bia_rj', display_name: 'Bia', avatar: '', avatar_color: '' },
  likes: 0,
  replies: 0,
  liked: false,
  mine: false,
  hidden: false,
  ...changes,
})

export const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
export const fail = (status: number, code: string) => json(status, { error: { code, message: `server: ${code}` } })
export const noContent = () => new Response(null, { status: 204 })

/** Answers each "METHOD /path" with the given response. */
export const routes: Record<string, (init?: RequestInit) => Response | Promise<Response>> = {}

export const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  const route = routes[`${init?.method} ${url}`]
  if (!route) throw new TypeError('network error')
  return route(init)
})

export const callsTo = (request: string) => fetchMock.mock.calls.filter(([url, init]) => `${init?.method} ${url}` === request)
export const bodiesTo = (request: string) => callsTo(request).map(([, init]) => JSON.parse(String(init?.body)))

export function startServer() {
  localStorage.clear()
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  for (const request of Object.keys(routes)) delete routes[request]
  Object.assign(routes, {
    'GET /api/me': () => json(200, me()),
    'GET /api/courses': () => json(200, { courses: [] }),
    'GET /api/friends': () => json(200, { friends: [], incoming: [], outgoing: [], blocked: [] }),
  })
}

export function open(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return client
}
