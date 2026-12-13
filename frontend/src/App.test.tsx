import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import { App } from './App'

const me = {
  id: '1',
  email: 'ana@exemplo.com',
  settings: {
    language_code: 'hr',
    new_per_day: 20,
    show_profanity: false,
    auto_speak: true,
    speech_rate: 1,
    theme: 'dark',
  },
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const fail = (status: number, code: string, message: string) => json(status, { error: { code, message } })

/** Answers each "METHOD /path" with the given response. */
let routes: Record<string, () => Response>
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  const route = routes[`${init?.method} ${url}`]
  if (!route) throw new TypeError('network error')
  return route()
})

beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  routes = { 'GET /api/me': () => fail(401, 'unauthenticated', 'Entre na sua conta para continuar.') }
})

function open(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function fillAndSubmit(button: string) {
  await userEvent.type(await screen.findByLabelText('E-mail'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText(/Senha/), 'senha-segura')
  await userEvent.click(screen.getByRole('button', { name: button }))
}

test('sends visitors to the login screen', async () => {
  open('/')
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
})

test('signs up, applies the theme and logs out', async () => {
  routes['POST /api/auth/signup'] = () => json(201, me)
  routes['POST /api/auth/logout'] = () => new Response(null, { status: 204 })
  open('/cadastrar')

  await fillAndSubmit('Criar conta')
  expect(await screen.findByText('ana@exemplo.com')).toBeInTheDocument()
  expect(document.documentElement.dataset.theme).toBe('dark')
  const call = fetchMock.mock.calls.find(([url]) => url === '/api/auth/signup')
  expect(JSON.parse(String(call?.[1]?.body))).toEqual({ email: 'ana@exemplo.com', password: 'senha-segura' })

  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  expect(document.documentElement.dataset.theme).toBeUndefined()
})

test('shows the error message from the API', async () => {
  routes['POST /api/auth/login'] = () => fail(401, 'invalid_credentials', 'E-mail ou senha incorretos.')
  open('/entrar')
  await fillAndSubmit('Entrar')
  expect(await screen.findByText('E-mail ou senha incorretos.')).toBeInTheDocument()
})

test('explains when the server is unreachable and lets the user retry', async () => {
  routes = {}
  open('/')
  expect(await screen.findByText(/Sem conexão com o servidor/)).toBeInTheDocument()

  routes['GET /api/me'] = () => json(200, me)
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
  expect(await screen.findByText('ana@exemplo.com')).toBeInTheDocument()
})
