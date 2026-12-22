import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import * as effects from './features/practice/effects'
import * as photo from './features/profile/photo'
import { recordingOf } from './features/story/voices'
import { expectErrors } from './test/expectErrors'
import { App } from './App'

const me = {
  id: '1',
  email: 'ana@exemplo.com',
  settings: {
    course_code: 'pt-hr',
    new_per_day: 20,
    show_profanity: false,
    auto_speak: true,
    speech_rate: 1,
    theme: 'dark',
    display_name: '',
    avatar: '',
    avatar_color: '',
    reason: '',
    daily_goal: null,
    avatar_photo: null,
    username: null as string | null,
    username_changed_at: null as string | null,
    country: '',
    bio: '',
    languages: [],
    interests: [],
  },
}

const card = (front: string, extra = {}) => ({
  id: front,
  front,
  pronunciation: 'pron',
  translation: `translation of ${front}`,
  street_equivalent: null,
  cultural_note: null,
  register: 'rua',
  region: 'zagreb',
  profanity_level: 0,
  native_reviewed: false,
  speak_text: null,
  ...extra,
})

const course = (code: string, base: string, baseName: string, target: string, name: string, sample: string) => ({
  code,
  base_language: base,
  base_language_name: baseName,
  target_language: target,
  name,
  place: 'Place',
  card_count: 22,
  sample: card(sample),
})

const courses = [
  course('pt-hr', 'pt-BR', 'Português', 'hr', 'Croata', 'Kak si, brate?'),
  course('pt-es', 'pt-BR', 'Português', 'es-AR', 'Espanhol argentino', 'Che, ¿todo bien?'),
  course('hr-pt', 'hr', 'Hrvatski', 'pt-BR', 'Brazilski portugalski', 'Fala, mermão!'),
  course('pt-it', 'pt-BR', 'Português', 'it', 'Italiano', 'Ciao! Ti serve una mano?'),
  course('it-pt', 'it', 'Italiano', 'pt-BR', 'Portoghese del Brasile', 'E aí, beleza?'),
]

/** The totals of who never finished a round of exercises. */
const noRounds = {
  rounds_today: 0,
  round_questions_today: 0,
  best_run_today: 0,
  total_rounds: 0,
  total_round_questions: 0,
  total_round_right: 0,
}

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const fail = (status: number, code: string, message: string) => json(status, { error: { code, message } })

/** Answers each "METHOD /path" with the given response. */
let routes: Record<string, (init?: RequestInit) => Response | Promise<Response>>
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  const route = routes[`${init?.method} ${url}`]
  if (!route) throw new TypeError('network error')
  return route(init)
})

beforeEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  // The browser of the tests speaks English.
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('pt-BR')
  routes = {
    'GET /api/me': () => fail(401, 'unauthenticated', 'Entre na sua conta para continuar.'),
    'GET /api/courses': () => json(200, { courses }),
    'GET /api/friends': () => json(200, { friends: [], incoming: [], outgoing: [], blocked: [] }),
    'GET /api/decks?course=pt-hr': () => json(200, { decks: [{ id: 'd1', name: 'Cumprimentos', card_count: 5, seen_count: 3, due_count: 2 }] }),
    'GET /api/decks?course=pt-es': () => json(200, { decks: [{ id: 'd2', name: 'Gírias porteñas', card_count: 1, seen_count: 0, due_count: 0 }] }),
  }
})

/** The JSON body of the last request to the given address. */
function sentTo(url: string) {
  const call = fetchMock.mock.calls.filter(([u]) => u === url).at(-1)
  return JSON.parse(String(call?.[1]?.body))
}

function open(path: string) {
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

async function fillAndSubmit(button: string) {
  await screen.findByLabelText('E-mail')
  const username = screen.queryByLabelText('Nome de usuário')
  if (username) await userEvent.type(username, 'ana_sp')
  await userEvent.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText(/Senha/), 'Senha-segura1')
  await userEvent.click(screen.getByRole('button', { name: button }))
}

test('a visitor who learns Portuguese meets the friend from their own country, in their city', async () => {
  open('/')
  await screen.findByRole('heading', { name: 'Aprenda croata como se fala lá.' })
  await userEvent.click(within(screen.getByRole('group', { name: 'Eu falo' })).getByRole('radio', { name: /Italiano/ }))

  expect(await screen.findByRole('heading', { name: /Portoghese del Brasile/i })).toBeInTheDocument()
  const hero = document.querySelector('main section')!
  expect(hero.querySelector('img')).toHaveAttribute('src', expect.stringContaining('julian-maggie'))
  expect(hero.closest('[data-city]')).toHaveAttribute('data-city', 'torino')
  expect(screen.getByText('E aí, beleza?')).toBeInTheDocument()
})

test.each([
  ['en-US', 'en-pt', 'en-GB', 'Learn your first phrase'],
  ['fr-CA', 'fr-pt', 'fr-FR', 'Apprendre la première phrase'],
  ['ja', 'ja-pt', 'ja', '最初のフレーズを覚える'],
])('a visitor whose browser speaks %s is greeted in that language', async (browser, code, base, join) => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(browser)
  routes['GET /api/courses'] = () => json(200, { courses: [...courses, course(code, base, 'x', 'pt-BR', 'x', 'Fala, mermão!')] })
  open('/')
  expect((await screen.findAllByRole('link', { name: join })).length).toBeGreaterThan(0)
})

test('visitors choose what to learn and sign up for that course', async () => {
  routes['POST /api/auth/signup'] = () => json(201, { ...me, settings: { ...me.settings, course_code: 'pt-es' } })
  routes['POST /api/auth/logout'] = () => new Response(null, { status: 204 })
  open('/')

  expect(await screen.findByRole('heading', { name: 'Aprenda croata como se fala lá.' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('radio', { name: /Espanhol argentino/ }))
  expect(screen.getByRole('heading', { name: 'Aprenda espanhol argentino como se fala lá.' })).toBeInTheDocument()
  await userEvent.click(screen.getAllByRole('link', { name: 'Aprender a primeira frase' })[0])
  // What was chosen comes along.
  expect(await screen.findByRole('radio', { name: /Espanhol argentino/ })).toBeChecked()
  expect(screen.getByText('Che, ¿todo bien?')).toBeInTheDocument()

  await fillAndSubmit('Criar conta')
  expect(await screen.findByText('Gírias porteñas')).toBeInTheDocument()
  // Facundo teaches Argentine Spanish.
  expect(document.querySelector('main img[src*="/characters/"]')).toHaveAttribute('src', expect.stringContaining('facundo'))
  expect(sentTo('/api/auth/signup')).toEqual({ email: 'ana@exemplo.com', password: 'Senha-segura1', course: 'pt-es', username: 'ana_sp' })
  expect(document.documentElement.dataset.theme).toBe('dark')

  await userEvent.click(await screen.findByRole('link', { name: 'Mais' }))
  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  expect(document.documentElement.dataset.theme).toBeUndefined()
})

test('Maggie is at the door for who learns Italian and for who speaks it', async () => {
  open('/cadastrar')
  const drawn = () => document.querySelector('aside img')?.getAttribute('src')
  await userEvent.click(await screen.findByRole('radio', { name: /Italiano.*Place/ }))
  expect(drawn()).toContain('maggie')
  await userEvent.click(screen.getByRole('radio', { name: 'Italiano' }))
  expect(screen.getByText('E aí, beleza?')).toBeInTheDocument()
  expect(drawn()).toContain('maggie')
})

test('the interface follows the language the person speaks', async () => {
  routes['POST /api/auth/login'] = () => fail(401, 'invalid_credentials', 'E-mail ou senha incorretos.')
  open('/cadastrar')
  await userEvent.click(await screen.findByRole('radio', { name: 'Hrvatski' }))
  expect(screen.getByText('Govori kao domaći.')).toBeInTheDocument()
  expect(screen.getByText('Fala, mermão!')).toHaveAttribute('lang', 'pt-BR')
  expect(document.documentElement.lang).toBe('hr')

  await userEvent.click(screen.getByRole('link', { name: 'Prijava' }))
  await userEvent.type(screen.getByLabelText('E-pošta'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText('Lozinka'), 'senha-errada')
  await userEvent.click(screen.getByRole('button', { name: 'Prijava' }))
  expect(await screen.findByText('Pogrešna e-pošta ili lozinka.')).toBeInTheDocument()
})

test('a logged in user switches course from home', async () => {
  let saved = me
  routes['GET /api/me'] = () => json(200, saved)
  routes['PATCH /api/me/settings'] = (init) => {
    saved = { ...me, settings: { ...me.settings, ...JSON.parse(String(init?.body)) } }
    return json(200, saved.settings)
  }
  open('/')
  expect(await screen.findByText('Cumprimentos')).toBeInTheDocument()
  expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Trocar de idioma: Croata' }))
  await userEvent.click(screen.getByRole('radio', { name: /Espanhol argentino/ }))
  expect(await screen.findByText('Gírias porteñas')).toBeInTheDocument()
  expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  expect(sentTo('/api/me/settings')).toEqual({ course_code: 'pt-es' })
})

test('the language spoken changes in the settings and not in the header', async () => {
  let saved = me
  routes['GET /api/me'] = () => json(200, saved)
  routes['PATCH /api/me/settings'] = (init) => {
    saved = { ...me, settings: { ...me.settings, ...JSON.parse(String(init?.body)) } }
    return json(200, saved.settings)
  }
  open('/configuracoes')
  const spoken = await screen.findByRole('group', { name: 'Eu falo' })
  await userEvent.click(screen.getByRole('button', { name: 'Trocar de idioma: Croata' }))
  expect(within(screen.getByRole('banner')).getByRole('radio', { name: /Espanhol argentino/ })).toBeInTheDocument()
  expect(within(screen.getByRole('banner')).queryByText('Eu falo')).not.toBeInTheDocument()
  await userEvent.keyboard('{Escape}')

  // Nothing is saved yet: the courses of that language are listed, in Croatian.
  await userEvent.click(within(spoken).getByRole('radio', { name: 'Hrvatski' }))
  expect(screen.getByText('Sad odaberi što želiš naučiti.')).toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url]) => url === '/api/me/settings')).toBe(false)

  await userEvent.click(screen.getByRole('radio', { name: /Brazilski portugalski/ }))
  await waitFor(() => expect(sentTo('/api/me/settings')).toEqual({ course_code: 'hr-pt' }))
  expect(await screen.findByRole('heading', { name: 'Postavke' })).toBeInTheDocument()
})

test('with a single course to learn, the header has nothing to change', async () => {
  routes['GET /api/me'] = () => json(200, { ...me, settings: { ...me.settings, course_code: 'hr-pt' } })
  open('/configuracoes')
  expect(await screen.findByRole('group', { name: 'Govorim' })).toBeInTheDocument()
  expect(within(screen.getByRole('banner')).queryByRole('button', { name: /Brazilski portugalski/ })).not.toBeInTheDocument()
})

test('settings are saved as soon as they are chosen', async () => {
  let saved = me
  routes['GET /api/me'] = () => json(200, saved)
  routes['PATCH /api/me/settings'] = (init) => {
    saved = { ...me, settings: { ...saved.settings, ...JSON.parse(String(init?.body)) } }
    return json(200, saved.settings)
  }
  open('/')
  await userEvent.click(await screen.findByRole('link', { name: 'Mais' }))
  await userEvent.click(await screen.findByRole('link', { name: 'Configurações' }))
  expect(screen.queryByText('Fichas novas por dia')).not.toBeInTheDocument()

  await userEvent.click(await screen.findByRole('radio', { name: 'Claro' }))
  expect(await screen.findByText('Configurações salvas.')).toBeInTheDocument()
  expect(sentTo('/api/me/settings')).toEqual({ theme: 'light' })
  expect(screen.getByRole('radio', { name: 'Claro' })).toBeChecked()
  await waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'))

  // The sounds are a matter of this device.
  await userEvent.click(screen.getByRole('switch', { name: 'Sons nos exercícios' }))
  expect(localStorage.getItem('zovemse.effects')).toBe('off')
})

test('one account gets a letter after logging in', async () => {
  routes['GET /api/decks?course=hr-pt'] = () => json(200, { decks: [{ id: 'd3', name: 'Pozdravi', card_count: 5, seen_count: 0, due_count: 0 }] })
  routes['POST /api/auth/login'] = () => json(200, { ...me, letter: true })
  routes['GET /api/letter'] = () =>
    json(200, {
      name: 'Ana',
      title: 'Samo za tebe',
      subtitle: 'Bok',
      cover: { name: 'one', alt: 'Plaža' },
      ticket: { title: 'Karta', from: 'Zagreb', to: 'Rio', details: [{ label: 'Putnica', value: 'Ana' }], note: 'Sretan put' },
      intro: 'Okreni',
      photos: [{ name: 'two', alt: 'Auto', caption: 'Vozimo se', card: { front: 'Sorriso', pronunciation: 'pron', meaning: 'Osmijeh' } }],
      text: ['Volim tvoje ime'],
      cards: [{ front: 'Saudade', pronunciation: 'pron', meaning: 'Nedostaješ mi' }],
      continue: 'Idemo',
    })
  open('/entrar')
  await fillAndSubmit('Entrar')
  expect(await screen.findByRole('heading', { name: 'Samo za tebe' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Plaža' })).toHaveAttribute('src', '/api/letter/photos/one')
  expect(screen.getByText('Vozimo se')).toBeInTheDocument()
  expect(screen.queryByText('Nedostaješ mi')).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: /Saudade/ }))
  expect(screen.getByText('Nedostaješ mi')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Idemo' }))
  // The app is in Croatian, even for an account made in Portuguese.
  expect(await screen.findByText('Pozdravi')).toBeInTheDocument()
  expect(screen.queryByRole('radio', { name: 'Português' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Za tebe' })).toBeInTheDocument()
  // Kat is her main character, even though Portuguese is Julian's.
  expect(document.querySelector('main img[src*="/characters/"]')).toHaveAttribute('src', expect.stringContaining('kat'))
  await userEvent.click(screen.getByRole('link', { name: 'Više' }))
  expect(screen.getByRole('button', { name: 'Odjava' })).toBeInTheDocument()
})

test('swear words stay hidden until the user asks for them', async () => {
  let shown = false
  routes['GET /api/me'] = () => json(200, me)
  routes['PATCH /api/me/settings'] = () => {
    shown = true
    return json(200, { ...me.settings, show_profanity: true })
  }
  routes['GET /api/decks/d1/cards'] = () =>
    json(200, {
      id: 'd1',
      name: 'Xingamentos leves',
      target_language: 'hr',
      cards: shown ? [card('Ma daj'), card('Jebiga', { profanity_level: 2 })] : [card('Ma daj')],
      hidden_count: shown ? 0 : 1,
    })
  open('/baralhos/d1')

  expect(await screen.findByText('1 ficha com palavrão está escondida.')).toBeInTheDocument()
  expect(screen.queryByText('Jebiga')).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Mostrar palavrões' }))
  expect(await screen.findByText('Jebiga')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Esconder palavrões' })).toBeInTheDocument()
})

test('users write their own cards, one after the other', async () => {
  const body = (init?: RequestInit) => JSON.parse(String(init?.body))
  routes['GET /api/me'] = () => json(200, me)
  routes['POST /api/cards'] = (init) =>
    body(init).front === 'Ajme' ? fail(409, 'card_exists', 'x') : json(201, card(body(init).front))
  open('/')
  await userEvent.click(await screen.findByRole('link', { name: 'Mais' }))
  await userEvent.click(await screen.findByRole('link', { name: 'Criar ficha' }))
  const front = () => screen.getByLabelText('Palavra ou frase (Croata)')
  await userEvent.type(front(), 'Ajme')
  await userEvent.type(screen.getByLabelText('Tradução'), 'Ai')
  await userEvent.click(screen.getByRole('radio', { name: 'Gíria, entre amigos' }))
  await userEvent.click(screen.getByRole('button', { name: 'Salvar ficha' }))
  expect(await screen.findByText('Você já tem uma ficha com essa frase.')).toBeInTheDocument()
  expect(front()).toHaveValue('Ajme') // nothing typed is lost

  await userEvent.type(front(), ' meni ')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar ficha' }))
  expect(await screen.findByText(/“Ajme meni” foi salva/)).toBeInTheDocument()
  expect(sentTo('/api/cards')).toEqual({ front: 'Ajme meni', translation: 'Ai', pronunciation: '', cultural_note: '', register: 'rua' })
  expect(front()).toHaveValue('')
  expect(front()).toHaveFocus()
})

test('an own card is corrected and deleted from its deck', async () => {
  let own = [card('Ajme', { id: 'k1' })]
  routes['GET /api/me'] = () => json(200, me)
  routes['GET /api/decks/own/cards'] = () =>
    json(200, { id: 'own', name: 'Minhas fichas', official: false, target_language: 'hr', cards: own, hidden_count: 0 })
  routes['PUT /api/cards/k1'] = (init) => {
    own = [card(JSON.parse(String(init?.body)).front, { id: 'k1' })]
    return json(200, own[0])
  }
  routes['DELETE /api/cards/k1'] = () => {
    own = []
    return new Response(null, { status: 204 })
  }
  open('/baralhos/own')
  await userEvent.click(await screen.findByRole('link', { name: 'Editar: Ajme' }))
  await userEvent.type(await screen.findByLabelText('Palavra ou frase (Croata)'), '!')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar ficha' }))
  await userEvent.click(await screen.findByRole('link', { name: 'Editar: Ajme!' }))

  await userEvent.click(await screen.findByRole('button', { name: 'Excluir ficha' }))
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  expect(own).toHaveLength(1)
  await userEvent.click(screen.getByRole('button', { name: 'Excluir ficha' }))
  await userEvent.click(screen.getByRole('button', { name: 'Excluir ficha' }))
  expect(await screen.findByText('Você ainda não tem fichas aqui.')).toBeInTheDocument()
})

test('official cards cannot be edited', async () => {
  routes['GET /api/me'] = () => json(200, me)
  routes['GET /api/decks/d1/cards'] = () =>
    json(200, { id: 'd1', name: 'Cumprimentos', official: true, target_language: 'hr', cards: [card('Bok')], hidden_count: 0 })
  open('/baralhos/d1/fichas/Bok')
  expect(await screen.findByRole('heading', { name: 'Cumprimentos' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Editar/ })).not.toBeInTheDocument()
})

test('sends visitors from private pages to the login', async () => {
  open('/baralhos/d1')
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
})

test('explains when the server is unreachable and lets the user retry', async () => {
  const working = routes
  routes = {}
  open('/')
  expect(await screen.findByText(/Sem conexão com o servidor/)).toBeInTheDocument()

  routes = { ...working, 'GET /api/me': () => json(200, me) }
  await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
  expect(await screen.findByRole('link', { name: 'Mais' })).toBeInTheDocument()
})

test('a page that breaks becomes a message, instead of an empty screen', async () => {
  expectErrors()
  routes['GET /api/me'] = () => json(200, me)
  // An answer without the cards, which the page counts on.
  routes['GET /api/decks/d1/cards'] = () => json(200, { id: 'd1', name: 'Cumprimentos', official: true })
  open('/baralhos/d1')
  expect(await screen.findByText(/Algo deu errado do nosso lado/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
})

describe('the story', () => {
  /** A line, whose words are buttons with hints. */
  const said = (text: string) => screen.getByText((_, element) => element !== null && ['P', 'SPAN'].includes(element.tagName) && element.hasAttribute('lang') && element.textContent === text)

  let sent: { card_id: string; grade: number }[]

  beforeEach(() => {
    sent = []
    routes['GET /api/me'] = () => json(200, me)
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Cumprimentos', official: true, situation: 'cumprimentos', card_count: 5, seen_count: 3, due_count: 2 }] })
    routes['GET /api/decks/d1/cards'] = () =>
      json(200, {
        id: 'd1',
        name: 'Cumprimentos',
        official: true,
        target_language: 'hr',
        cards: ['Bok', 'Dobro sam', 'A ti?', 'Kako se zoveš?'].map((front) => card(front)),
        hidden_count: 0,
      })
    routes['POST /api/study/review'] = (init) => {
      const { reviews } = JSON.parse(String(init?.body))
      sent.push(...reviews)
      return json(200, { results: [] })
    }
  })

  const next = () => userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
  /** Touches the pieces of a line, in this order. */
  const put = async (...words: string[]) => {
    for (const word of words) await userEvent.click(screen.getAllByRole('button', { name: word }).at(-1)!)
  }

  test('starts at home, teaches, never grades the cards and remembers the place', async () => {
    // The letters come first, and were seen.
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-letras': { finished: true } }))
    open('/')
    await screen.findByText('Cumprimentos')
    await userEvent.click(screen.getByRole('link', { name: 'Começar' }))
    expect(await screen.findByText(/No dia seguinte, Julian sai/)).toBeInTheDocument()
    await next()
    await next()
    expect(said('Bok! Kako si?')).toHaveAttribute('lang', 'hr')
    // The meaning is there until the person hides it.
    expect(screen.getByText('Oi! Como você está?')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Esconder tradução' }))
    expect(screen.queryByText('Oi! Como você está?')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver tradução' }))
    await next()
    await next()
    await put('dobro', 'sam', 'a', 'ti')
    await next()

    // A wrong answer explains and lets the person try again.
    expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Boa noite!' }))
    expect(screen.getByText('Quase!')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Estou bem, e você?' }))
    expect(screen.getByText('Isso aí!')).toBeInTheDocument()

    await next()
    await userEvent.click(screen.getByRole('link', { name: 'Sair da história' }))
    await userEvent.click(await screen.findByRole('link', { name: 'Continuar' }))
    expect(await screen.findByText(/“Bok” serve para chegar/)).toBeInTheDocument()
    // The story is part of the lesson: the daily review is what grades the cards.
    expect(sent).toEqual([])
  })

  test('home and the path agree on where the person is, whatever episodes were missed', async () => {
    const stop = (situation: string, lesson_done: boolean) => ({ id: situation, name: situation, official: true, situation, card_count: 5, seen_count: 0, due_count: 0, lesson_done })
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [stop('alfabeto', true), stop('cumprimentos', true), stop('basicos', false), stop('girias', false)] })
    routes['GET /api/study/queue?deck=all'] = () => json(200, { target_language: 'hr', cards: [], next_due_at: null })
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-letras': { step: 'sign' } }))
    open('/')
    const basics = '/historia/croatia-basicos'
    expect(await screen.findByRole('link', { name: 'Começar' })).toHaveAttribute('href', basics)
    expect(await screen.findByRole('link', { name: /episódio 3/i })).toHaveAttribute('href', basics)
    expect(screen.getByRole('link', { name: 'Episódio 1: Continuar' })).toBeInTheDocument()
    expect(screen.getByText(/Termine o episódio 4 para abrir este/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Começar' }))
    expect(await screen.findByRole('link', { name: 'Sair da história' })).toBeInTheDocument()
    expect(screen.queryByText(/Termine o episódio/)).not.toBeInTheDocument()
  })

  test('a line is heard when it appears, and again with the button', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue()
    URL.createObjectURL = () => 'blob:sound'
    URL.revokeObjectURL = () => {}
    const url = recordingOf('kat', 'Zovem se Kat. Drago mi je!')!
    const asked: string[] = []
    vi.stubGlobal('fetch', async (wanted: string, init?: RequestInit) => {
      if (wanted !== url) return fetchMock(wanted, init)
      asked.push(wanted)
      return new Response('mp3')
    })
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-01': { step: 'kat' } }))
    open('/historia/croatia-01')
    await waitFor(() => expect(play).toHaveBeenCalledOnce())
    await userEvent.click(screen.getByRole('button', { name: 'Ouvir: Zovem se Kat. Drago mi je!' }))
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2))
    // Seeing the translation does not say it again.
    await userEvent.click(screen.getByRole('button', { name: 'Esconder tradução' }))
    expect(asked).toHaveLength(2)
  })

  test('a word says what it means when touched, and a line is put together', async () => {
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-01': { step: 'fine' } }))
    open('/historia/croatia-01')
    await userEvent.click(await screen.findByRole('button', { name: 'Dobro sam' }))
    expect(screen.getByRole('status')).toHaveTextContent(/bem/i)
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    await next()

    expect(screen.getByRole('heading', { name: 'Monte a fala em croata' })).toBeInTheDocument()
    await put('sam', 'dobro', 'a', 'ti')
    expect(screen.getByText('Quase!')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ver a resposta' }))
    expect(screen.getByText('Isso aí!')).toBeInTheDocument()
    await next()
    expect(screen.queryByRole('heading', { name: 'Monte a fala em croata' })).not.toBeInTheDocument()
    expect(sent).toEqual([])
  })

  test('ends with the words of the episode', async () => {
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-01': { step: 'ajde' } }))
    open('/historia/croatia-01')
    expect(await screen.findByText(/“Ajde” serve para tudo/)).toBeInTheDocument()
    await next()
    await put('bok', 'Kat')
    await next()
    expect(screen.getByRole('heading', { name: 'Episódio concluído!' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fazer os exercícios' })).toHaveAttribute('href', '/treinar/d1')
    expect(await screen.findByRole('button', { name: 'Ouvir: Dobro sam' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Voltar ao caminho' }))
    expect(await screen.findByRole('link', { name: 'Ver de novo' })).toBeInTheDocument()
  })

  test('a lesson shows its episode before the exercises, and lets the person skip it', async () => {
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-letras': { finished: true } }))
    open('/treinar/d1')
    expect(await screen.findByRole('heading', { name: 'Antes dos exercícios, a história' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver a história' })).toHaveAttribute('href', '/historia/croatia-01')
    await userEvent.click(screen.getByRole('button', { name: 'Ir direto para os exercícios' }))
    expect(await screen.findByText('Aula: Cumprimentos')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('zovemse.story.1') ?? '{}')['croatia-01']).toEqual({ skipped: true })
  })

  test('the cards of a deck wait for its lesson', async () => {
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Cumprimentos', official: true, situation: 'cumprimentos', card_count: 5, seen_count: 0, due_count: 0, lesson_done: false }] })
    routes['GET /api/study/queue?deck=d1'] = () => json(200, { target_language: 'hr', cards: [], next_due_at: null })
    open('/estudar/d1')
    expect(await screen.findByRole('heading', { name: 'Aula: Cumprimentos' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fazer os exercícios' })).toHaveAttribute('href', '/treinar/d1')
  })

  test('a card of a deck leads to where the story says it', async () => {
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-letras': { finished: true } }))
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Cumprimentos', official: true, situation: 'cumprimentos', card_count: 5, seen_count: 0, due_count: 0, lesson_done: true }] })
    routes['GET /api/study/queue?deck=d1'] = () =>
      json(200, { target_language: 'hr', cards: [{ ...card('Drago mi je'), deck_id: 'd1', new: true, delays: [60, 60, 60, 60] }], next_due_at: null })
    open('/estudar/d1')

    // Once the answer shows, the card leads to where the story says it.
    expect(await screen.findByText('Drago mi je')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ver na história' })).not.toBeInTheDocument()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('link', { name: 'Ver na história' })).toHaveAttribute('href', '/historia/croatia-01?passo=kat')
  })

  test('swearing in the story only shows to who asked for it', async () => {
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-xingamentos': { step: 'briga' } }))
    open('/historia/croatia-xingamentos')
    expect(await waitFor(() => said('Boli me briga. Ionako smo mokri!'))).toBeInTheDocument()
    await next()
    await userEvent.click(screen.getByRole('button', { name: 'Que não liga.' }))
    await next()
    expect(screen.getByText(/No fim da tarde, o sol volta/)).toBeInTheDocument()
  })

  test('goes on without the cards', async () => {
    delete routes['GET /api/decks/d1/cards']
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-01': { step: 'answer-name' } }))
    open('/historia/croatia-01')
    await userEvent.click(await screen.findByRole('button', { name: 'Zovem se Kat.' }))
    await next()
    // Put together before it is said.
    await put('zovem', 'se', 'Kat')
    expect(said('Zovem se Kat. Drago mi je!')).toBeInTheDocument()
    expect(sent).toEqual([])
  })

  test('from Croatian, Kat is the one who learns', async () => {
    routes['GET /api/me'] = () => json(200, { ...me, letter: true, settings: { ...me.settings, course_code: 'hr-pt' } })
    routes['GET /api/decks?course=hr-pt'] = () => json(200, { decks: [] })
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'rio-01': { step: 'kat' } }))
    open('/historia/rio-01')
    expect(await waitFor(() => said('Eu me chamo Kat.'))).toHaveAttribute('lang', 'pt-BR')
    expect(screen.getByText('Kat i Julian u Riju')).toBeInTheDocument()
  })

  describe('in Turin', () => {
    const atCourse = (course: string) => {
      routes['GET /api/me'] = () => json(200, { ...me, settings: { ...me.settings, course_code: course } })
      routes[`GET /api/decks?course=${course}`] = () =>
        json(200, { decks: [{ id: 't1', name: 'Encontro', official: true, situation: 'il_primo_incontro', card_count: 7, seen_count: 0, due_count: 0 }] })
      routes['GET /api/decks/t1/cards'] = () =>
        json(200, {
          id: 't1',
          name: 'Encontro',
          official: true,
          target_language: course === 'pt-it' ? 'it' : 'pt-BR',
          cards: ['Ciao! Ti serve una mano?', 'Si dice “oi”.', 'Sou a Maggie. Prazer!'].map((front) => card(front)),
          hidden_count: 0,
        })
    }

    test('Julian tells it to who learns Italian, and says in Portuguese what he says in Portuguese', async () => {
      atCourse('pt-it')
      open('/historia/torino-01')
      expect(await screen.findByText(/^Cheguei a Turim/)).toBeInTheDocument()
      expect(screen.getByText('Julian')).toBeInTheDocument()
      expect(screen.getByText('Piazza Castello')).toBeInTheDocument()
      await next()
      expect(said('Ciao! Ti serve una mano?')).toHaveAttribute('lang', 'it')
      expect(await screen.findByRole('button', { name: 'Ouvir: Ciao! Ti serve una mano?' })).toBeInTheDocument()
      await next()
      await put('ti', 'serve', 'una', 'mano')
      for (let i = 0; i < 5; i++) await next()
      // Said in Portuguese: the Italian is shown as its equivalent, never as what he said.
      expect(screen.getByText('A gente diz “oi”.')).toHaveAttribute('lang', 'pt-BR')
      expect(screen.getByText('Em italiano:')).toBeInTheDocument()
      expect(said('Si dice “oi”.')).toHaveAttribute('lang', 'it')
      expect(screen.queryByRole('button', { name: 'Esconder tradução' })).not.toBeInTheDocument()
      await next()
      await next()

      // Only the question of this direction, asked in Portuguese and answered in Italian.
      expect(screen.getByRole('heading', { name: 'Como se diz isso em italiano?' })).toBeInTheDocument()
      expect(said('Oi! Precisa de uma ajuda?')).toHaveAttribute('lang', 'pt-BR')
      await userEvent.click(screen.getByRole('button', { name: 'Sono Maggie. Piacere!' }))
      expect(screen.getByText(/“Sono Maggie. Piacere!” quer dizer “Sou a Maggie. Prazer!”/)).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Ciao! Ti serve una mano?' }))
      expect(sent).toEqual([])
      await next()
      expect(screen.getByRole('heading', { name: 'Episódio concluído!' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Próximo episódio' })).toHaveAttribute('href', '/historia/torino-02')

      // The other direction did not move.
      const saved = JSON.parse(localStorage.getItem('zovemse.story.1') ?? '{}')
      expect(saved['pt-it/torino-01']).toMatchObject({ finished: true })
      expect(saved['it-pt/torino-01']).toBeUndefined()
    })

    test('Maggie tells it in Italian to who learns Portuguese', async () => {
      atCourse('it-pt')
      localStorage.setItem('zovemse.story.1', JSON.stringify({ 'pt-it/torino-01': { finished: true } }))
      open('/historia/torino-01')
      expect(await screen.findByText(/^Stavo andando alle prove/)).toBeInTheDocument()
      expect(screen.getByText('Maggie')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: /Episodio 1: Il primo incontro/ })).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Continua' }))
      expect(said('Oi! Precisa de uma ajuda?')).toHaveAttribute('lang', 'pt-BR')
      for (let i = 0; i < 7; i++) await userEvent.click(screen.getByRole('button', { name: 'Continua' }))
      expect(screen.getByRole('heading', { name: 'Come si dice in portoghese?' })).toBeInTheDocument()
      expect(screen.getByText('Sono Maggie. Piacere!')).toHaveAttribute('lang', 'it')
      expect(screen.queryByText('torino-01-pt-BR_to_it-q1')).not.toBeInTheDocument()
      expect(screen.getAllByRole('button', { name: /Prazer|ajuda|chamo/ })).toHaveLength(3)
    })
  })

  test('courses without a story go home', async () => {
    routes['GET /api/me'] = () => json(200, { ...me, settings: { ...me.settings, course_code: 'pt-es' } })
    open('/historia/croatia-01')
    expect(await screen.findByText('Gírias porteñas')).toBeInTheDocument()
    expect(screen.queryByText('Modo História')).not.toBeInTheDocument()
  })
})

describe('studying', () => {
  const day = 86_400
  const studyCard = (front: string, fresh = true) => ({
    ...card(front),
    new: fresh,
    delays: [60, day, 3 * day, 61 * day],
  })
  const queueOf = (...cards: object[]) => ({ target_language: 'hr', cards, next_due_at: null as string | null })
  let queue: ReturnType<typeof queueOf>
  let sent: { id: string; card_id: string; grade: number }[][]

  beforeEach(() => {
    queue = queueOf(studyCard('Bok', false), studyCard('Hvala'))
    sent = []
    routes['GET /api/me'] = () => json(200, me)
    routes['GET /api/study/queue?deck=all'] = () => json(200, queue)
    routes['POST /api/study/review'] = (init) => {
      const { reviews } = JSON.parse(String(init?.body))
      sent.push(reviews)
      return json(200, { results: reviews.map((r: { card_id: string }) => ({ card_id: r.card_id, delays: [60, day, day, day] })) })
    }
  })

  test('flips and grades with the keyboard until the day is done', async () => {
    open('/estudar')
    expect(await screen.findByText('Bok')).toBeInTheDocument()
    expect(screen.getByText('1 para revisar')).toBeInTheDocument()
    expect(screen.getByText('1 nova')).toBeInTheDocument()
    expect(screen.queryByText('translation of Bok')).not.toBeInTheDocument()

    await userEvent.keyboard('3') // ignored: the answer is still hidden
    expect(screen.getByText('Bok')).toBeInTheDocument()

    await userEvent.keyboard(' ')
    expect(screen.getByText('translation of Bok')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Errei\s*1 min/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Fácil\s*2 meses/ })).toBeInTheDocument()

    await userEvent.keyboard('1') // wrong: comes back after the other card
    expect(screen.getByText('Hvala')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Virar ficha' }))
    await userEvent.click(screen.getByRole('button', { name: /Bom/ }))
    expect(screen.getByText('Bok')).toBeInTheDocument()

    queue = { ...queueOf(), next_due_at: '2030-01-02T12:00:00Z' }
    await userEvent.keyboard(' 4')
    expect(await screen.findByRole('heading', { name: 'Por hoje é só' })).toBeInTheDocument()
    expect(screen.getByText(/A próxima revisão é .*2 de janeiro/)).toBeInTheDocument()
    expect(sent.flat().map((r) => [r.card_id, r.grade])).toEqual([
      ['Bok', 1],
      ['Hvala', 3],
      ['Bok', 4],
    ])
  })

  test('answers that fail to save are kept and sent again', async () => {
    const save = routes['POST /api/study/review']
    routes['POST /api/study/review'] = () => fail(500, 'internal', 'x')
    open('/estudar')
    await screen.findByText('Bok')
    await userEvent.keyboard(' 3')
    expect(await screen.findByText(/ainda não foram salvas/)).toBeInTheDocument()

    routes['POST /api/study/review'] = save
    await userEvent.keyboard(' 3')
    expect(await screen.findByText('Bok')).toBeInTheDocument() // a fresh queue
    expect(sent.flat().map((r) => r.card_id)).toEqual(['Bok', 'Hvala'])
  })

  test('home sums up the day', async () => {
    open('/')
    expect(await screen.findByText('Hoje: 1 para revisar')).toBeInTheDocument()
    expect(screen.getByText('3 de 5 fichas vistas')).toBeInTheDocument()
  })

  test('the streak shows at home and the day is summed up at the end', async () => {
    const stats = { streak: 4, studied_today: false, answers_today: 0, right_today: 0, total_answers: 0, total_right: 0, ...noRounds }
    routes['GET /api/study/stats'] = () => json(200, stats)
    open('/')
    expect(await screen.findByText('4 dias seguidos')).toBeInTheDocument()
    expect(screen.getByText(/Estude hoje para não perder/)).toBeInTheDocument()

    Object.assign(stats, { streak: 5, studied_today: true, answers_today: 3, right_today: 2 })
    queue = queueOf()
    await userEvent.click(screen.getByRole('link', { name: /^Revisar \d+ ficha/ }))
    expect(await screen.findByText('5 dias seguidos')).toBeInTheDocument()
    expect(screen.queryByText(/Estude hoje para não perder/)).not.toBeInTheDocument()
    expect(screen.getByText('Hoje você deu 3 respostas e acertou 67%.')).toBeInTheDocument()
  })

  test('home shows the quests of the day, and the header the streak and the level', async () => {
    routes['GET /api/study/stats'] = () =>
      json(200, { streak: 4, best_streak: 6, studied_today: true, answers_today: 2, right_today: 2, total_answers: 2, total_right: 2, ...noRounds, rounds_today: 1, best_run_today: 3, total_rounds: 1, total_round_questions: 9, total_round_right: 8 })
    open('/')
    expect(await screen.findByRole('heading', { name: 'Missões de hoje' })).toBeInTheDocument()
    expect(screen.getByText('Termine uma parte de aula ou um treino').closest('li')).toHaveTextContent('Feita!')
    expect(screen.getByText('Acerte 5 seguidas nos exercícios').closest('li')).toHaveTextContent('3/5')
    // Two answered, one to review and one new.
    expect(screen.getByText('Revise 4 fichas').closest('li')).toHaveTextContent('2/4')

    // Each one opens what is behind it, one at a time, without leaving the page.
    await userEvent.click(screen.getByRole('button', { name: '4 dias seguidos' }))
    const streak = screen.getByRole('group', { name: '4 dias seguidos' })
    expect(within(streak).getByText('Melhor sequência: 6 dias')).toBeInTheDocument()
    expect(within(streak).getByText('O dia de hoje já contou!')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Nível 2' }))
    expect(screen.queryByRole('group', { name: '4 dias seguidos' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Nível 2' })).getByText('112 XP')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('group', { name: 'Nível 2' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Missões de hoje' })).toBeInTheDocument()
  })

  test('the menu puts lessons and exercises first, and leaves the review alone', async () => {
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, {
        decks: [
          { id: 'd1', name: 'Cumprimentos', official: true, situation: 'cumprimentos', card_count: 5, seen_count: 0, due_count: 1, lesson_done: true },
          { id: 'd2', name: 'Básicos', official: true, situation: 'basicos', card_count: 5, seen_count: 0, due_count: 0, lesson_done: false },
        ],
      })
    open('/')
    const menu = await screen.findByRole('navigation', { name: 'Menu' })
    expect(await within(menu).findByRole('link', { name: 'Treinar: 1 para revisar' })).toBeInTheDocument()
    expect(within(menu).getAllByRole('link').slice(0, 6).map((a) => a.getAttribute('href'))).toEqual(['/', '/treinar', '/feed', '/missoes', '/amigos', '/mais'])
    expect(within(menu).getByRole('link', { name: 'Aprender' })).toHaveAttribute('aria-current', 'page')

    // The lesson is the button, and the review goes beside it.
    expect(await screen.findByRole('link', { name: 'Ver o episódio 3' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Revisar 1 ficha' })).toHaveAttribute('href', '/estudar')

    // Below it, where the language is spoken and one curiosity after the other.
    expect(await screen.findByRole('img', { name: 'Mapa: Croácia, com Zagreb marcada' })).toBeInTheDocument()
    expect(screen.getByText('Capital: Zagreb')).toBeInTheDocument()
    const curiosity = screen.getByRole('complementary', { name: 'Você sabia?' })
    const first = curiosity.textContent
    await userEvent.click(within(curiosity).getByRole('button', { name: 'Ver outra' }))
    expect(curiosity.textContent).not.toBe(first)

    await userEvent.click(within(menu).getByRole('link', { name: /^Treinar/ }))
    expect(await screen.findByRole('heading', { name: 'Aula: Básicos' })).toBeInTheDocument()
    const titles = within(screen.getByRole('main')).getAllByRole('heading', { level: 2 }).map((h) => h.textContent?.trim())
    expect(titles).toEqual(['Aula: Básicos', 'Refazer exercícios', 'Revisão do dia', 'Só na rua', 'Meus erros'])
    await userEvent.click(screen.getByRole('button', { name: 'Ler' }))
    await waitFor(() => expect(screen.queryByRole('navigation', { name: 'Menu' })).not.toBeInTheDocument())
  })

  test('home says when there is nothing left today', async () => {
    queue = queueOf()
    open('/')
    expect(await screen.findByText('Tudo em dia por hoje.')).toBeInTheDocument()
  })

  test('restarting a deck is at the end of its cards, and asks first', async () => {
    let wasReset = false
    routes['GET /api/decks/d1/cards'] = () =>
      json(200, { id: 'd1', name: 'Cumprimentos', official: true, target_language: 'hr', cards: [card(wasReset ? 'Novo' : 'Bok')], hidden_count: 0 })
    routes['POST /api/decks/d1/reset'] = () => {
      wasReset = true
      return new Response(null, { status: 204 })
    }
    open('/baralhos/d1')
    expect(await screen.findByRole('heading', { name: 'Bok' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Recomeçar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(wasReset).toBe(false)

    await userEvent.click(screen.getByRole('button', { name: 'Recomeçar' }))
    await userEvent.click(screen.getByRole('button', { name: /Zerar este baralho: Cumprimentos/ }))
    expect(screen.getByRole('heading', { name: 'Zerar “Cumprimentos”?' })).toBeInTheDocument()
    expect(wasReset).toBe(false)
    await userEvent.click(screen.getByRole('button', { name: 'Zerar baralho' }))
    expect(await screen.findByText('Novo')).toBeInTheDocument()
  })

  describe('with sound', () => {
    let spoken: { text: string; rate: number }[]
    const cancel = vi.fn()

    beforeEach(() => {
      spoken = []
      cancel.mockClear()
      vi.stubGlobal('SpeechSynthesisUtterance', class { rate = 1; constructor(readonly text: string) {} })
      vi.stubGlobal('speechSynthesis', {
        getVoices: () => [{ lang: 'hr-HR', name: 'Lana' }],
        speak: (u: { text: string; rate: number }) => spoken.push({ text: u.text, rate: u.rate }),
        cancel,
      })
      routes['PATCH /api/me/settings'] = () => json(200, me.settings)
    })

    test('plays the audio of the server', async () => {
      const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
      vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue()
      URL.createObjectURL = () => 'blob:sound'
      URL.revokeObjectURL = () => {}
      routes['GET /api/tts?card=Bok&rate=1&voice=kat'] = () => new Response('mp3')
      // Only recorded at the natural speed: the player slows it down.
      routes['GET /api/tts?card=Bok&rate=0.7&voice=kat'] = () => new Response('mp3', { headers: { 'X-Speech-Rate': '1' } })
      routes['GET /api/tts?card=Hvala&rate=1&voice=kat'] = () => new Response('mp3')
      open('/estudar')
      await waitFor(() => expect(play).toHaveBeenCalledOnce())
      // The next card is already on its way.
      await waitFor(() => expect(fetchMock.mock.calls.map(([url]) => url)).toContain('/api/tts?card=Hvala&rate=1&voice=kat'))
      expect(spoken).toEqual([])
      expect(screen.getByText('Voz sintética')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('switch', { name: 'Devagar' }))
      await waitFor(() => expect(play).toHaveBeenCalledTimes(2))
      expect((play.mock.contexts[1] as HTMLMediaElement).playbackRate).toBe(0.7)
      vi.restoreAllMocks()
    })

    test('listening hides the phrase, speaking keeps it quiet until the answer', async () => {
      routes['GET /api/tts?card=Bok&rate=1&voice=kat'] = () => fail(503, 'tts_not_recorded', 'x')
      open('/estudar')
      expect(await screen.findByText('Voz do navegador: Lana')).toBeInTheDocument()

      await userEvent.click(screen.getByRole('radio', { name: 'Ouvir' }))
      expect(screen.getByText('Ouça e tente entender.')).toBeInTheDocument()
      expect(screen.queryByText('Bok')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ouvir' })).toBeInTheDocument() // without the phrase
      await waitFor(() => expect(spoken).toHaveLength(2))
      await userEvent.keyboard(' ')
      expect(screen.getByText('Bok')).toBeInTheDocument()

      await userEvent.click(screen.getByRole('radio', { name: 'Falar' }))
      expect(screen.getByText('translation of Bok')).toBeInTheDocument()
      expect(screen.queryByText('Bok')).not.toBeInTheDocument()
      await userEvent.keyboard('o') // would give away the answer
      await userEvent.click(screen.getByRole('switch', { name: 'Devagar' }))
      expect(spoken).toHaveLength(2)
      await userEvent.keyboard(' ')
      expect(screen.getByText('Bok')).toBeInTheDocument()
      await waitFor(() => expect(spoken).toHaveLength(3))
      expect(localStorage.getItem('zovemse.mode')).toBe('speak')
    })

    test('cards about letters are always shown', async () => {
      localStorage.setItem('zovemse.mode', 'speak')
      routes['GET /api/decks?course=pt-hr'] = () => json(200, { decks: [{ id: 'd0', name: 'Letras', situation: 'alfabeto', official: true, card_count: 1, seen_count: 0, due_count: 0 }] })
      queue.cards = [{ ...studyCard('Č'), deck_id: 'd0' }, studyCard('Hvala')]
      open('/estudar')
      expect(await screen.findByText('Č')).toBeInTheDocument()
      expect(screen.queryByText('translation of Č')).not.toBeInTheDocument()
      await userEvent.keyboard(' 3')
      expect(screen.getByText('translation of Hvala')).toBeInTheDocument()
      expect(screen.queryByText('Hvala')).not.toBeInTheDocument()
    })

    test('a letter keeps its example word, and its sound, for the answer', async () => {
      const letter = { ...studyCard('R inicial'), pronunciation: 'h', translation: 'Soa como "h". Ex.: Rio', speak_text: 'Rio' }
      queue.cards = [letter, studyCard('Hvala')]
      routes['GET /api/tts?card=R inicial&rate=1&voice=kat'] = () => fail(503, 'tts_not_recorded', 'x')
      open('/estudar')
      expect(await screen.findByText('R inicial')).toBeInTheDocument()
      expect(screen.getByText('Como soa?')).toBeInTheDocument()
      // No button next to the letter: it would say "Rio", as if that were the R.
      expect(screen.queryByRole('button', { name: /^Ouvir/ })).not.toBeInTheDocument()
      await userEvent.keyboard('o')
      expect(spoken).toEqual([])

      await userEvent.keyboard(' ')
      await waitFor(() => expect(spoken).toEqual([{ text: 'Rio', rate: 1 }]))
      expect(screen.getByText('Soa como')).toBeInTheDocument()
      expect(screen.getByText('Exemplo')).toBeInTheDocument()
      expect(screen.getByText('R', { selector: 'mark' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ouvir: Rio' })).toBeInTheDocument()
    })

    test('listening shows the phrase when there is no voice', async () => {
      localStorage.setItem('zovemse.mode', 'listen')
      vi.stubGlobal('speechSynthesis', { getVoices: () => [{ lang: 'en-US', name: 'Sam' }], speak: vi.fn(), cancel })
      open('/estudar')
      expect(await screen.findByText('Este navegador não tem voz para esse idioma.')).toBeInTheDocument()
      expect(screen.getByText('Bok')).toBeInTheDocument()
    })

    test('falls back to the browser, repeats, slows down, stops and goes quiet', async () => {
      queue.cards = [{ ...studyCard('Bok'), speak_text: 'bok, bok' }, studyCard('Hvala'), studyCard('Da')]
      routes['GET /api/tts?card=Bok&rate=1&voice=kat'] = () => fail(503, 'tts_unavailable', 'x')
      open('/estudar')
      expect(await screen.findByText('Voz do navegador: Lana')).toBeInTheDocument()
      expect(spoken).toEqual([{ text: 'bok, bok', rate: 1 }])

      await userEvent.click(screen.getByRole('button', { name: 'Ouvir: Bok' }))
      expect(screen.queryByText('translation of Bok')).not.toBeInTheDocument()
      await userEvent.keyboard('o')
      await waitFor(() => expect(spoken).toHaveLength(3))

      await userEvent.click(screen.getByRole('switch', { name: 'Devagar' }))
      await waitFor(() => expect(spoken.at(-1)).toEqual({ text: 'bok, bok', rate: 0.7 }))
      expect(sentTo('/api/me/settings')).toEqual({ speech_rate: 0.7 })

      await userEvent.keyboard(' 3')
      await waitFor(() => expect(spoken.at(-1)).toEqual({ text: 'Hvala', rate: 0.7 }))

      cancel.mockClear()
      await userEvent.keyboard('{Escape}')
      expect(cancel).toHaveBeenCalled()

      await userEvent.click(screen.getByRole('switch', { name: 'Ler em voz alta' }))
      const before = spoken.length
      await userEvent.keyboard(' 3')
      expect(await screen.findByText('Da')).toBeInTheDocument()
      expect(spoken).toHaveLength(before)
    })
  })
})

describe('practice', () => {
  let sent: { card_id: string; grade: number }[]

  beforeEach(() => {
    sent = []
    routes['GET /api/me'] = () => json(200, me)
    routes['POST /api/study/review'] = (init) => {
      sent.push(...JSON.parse(String(init?.body)).reviews)
      return json(200, { results: [] })
    }
    routes['POST /api/study/rounds'] = () => new Response(null, { status: 204 })
  })

  const deckOf = (fronts: string[]) => () =>
    json(200, { id: 'd1', name: 'Transporte', official: true, target_language: 'hr', cards: fronts.map((f) => card(f)), hidden_count: 0 })

  /** A lesson shows each phrase before it asks for it. */
  async function meet() {
    expect(await screen.findByRole('heading', { name: 'Conheça a frase' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
  }

  /** Answers whatever question is showing, never right. */
  async function answerWrong() {
    const heading = screen.getByRole('heading', { level: 1 }).textContent
    const typed: Record<string, string> = {
      'Ouça e escreva': 'Escreva o que ouviu',
      'Escreva a frase': 'Escreva a frase',
      'Complete escrevendo': 'Escreva a palavra que falta',
      'Mude a palavra': 'Escreva a palavra que falta',
    }
    if (heading && typed[heading]) {
      await userEvent.type(screen.getByRole('textbox', { name: typed[heading] }), 'nešto')
    } else if (heading === 'Monte a frase' || heading === 'Arraste e complete') {
      // The words still to place are the enabled ones in the bank.
      const check = () => screen.getByRole('button', { name: 'Conferir' }) as HTMLButtonElement
      const free = () => screen.getAllByRole('button').filter((b) => b.closest('p:not([aria-live])') && !b.hasAttribute('data-gap') && !(b as HTMLButtonElement).disabled)
      while (check().disabled) await userEvent.click(free().at(-1)!)
    } else {
      await userEvent.click(screen.getAllByRole('listitem')[0].querySelector('button')!)
      return
    }
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
  }

  test('a round asks questions one after the other, and never grades the cards', async () => {
    // Two phrases of the person's own: no matching, and no lesson.
    routes['GET /api/decks/d1/cards'] = () =>
      json(200, { id: 'd1', name: 'Minhas fichas', official: false, target_language: 'hr', cards: ['Koliko košta karta?', 'Jednu kartu, molim.'].map((f) => card(f)), hidden_count: 0 })
    open('/treinar/d1')
    const kinds = ['Escreva a frase', 'Arraste e complete', 'Monte a frase', 'Ouça e escreva', 'Complete escrevendo', 'Complete a frase', 'Escolha a forma certa']
    const first = await screen.findByRole('heading', { level: 1 })
    expect(kinds).toContain(first.textContent)

    for (let i = 0; i < 2; i++) {
      await answerWrong()
      // The right phrase shows after any answer, with a way to hear it.
      expect(await screen.findByRole('button', { name: /^Ouvir: / })).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    }
    expect(await screen.findByRole('heading', { name: 'Treino concluído!' })).toBeInTheDocument()
    expect(sent).toEqual([])
  })

  test('a deck about an ending asks for the form, then for the word, and says why', async () => {
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Pedir', official: true, situation: 'acusativo', card_count: 1, seen_count: 0, due_count: 0, lesson_done: false }] })
    routes['GET /api/decks/d1/cards'] = deckOf(['Volim kavu'])
    routes['POST /api/decks/d1/lesson'] = () => new Response(null, { status: 204 })
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-acusativo': { finished: true } }))
    open('/treinar/d1')

    await meet()
    expect(await screen.findByRole('heading', { name: 'Escolha a forma certa' })).toBeInTheDocument()
    for (const form of ['kava', 'kavu', 'kavom']) expect(screen.getByRole('button', { name: form })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'kava' }))
    expect(screen.getByText(/o “-a” feminino vira “-u”/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(await screen.findByRole('heading', { name: 'Mude a palavra' })).toBeInTheDocument()
    expect(screen.getByText('Parta de:')).toHaveTextContent('Parta de: kava')
    await userEvent.type(screen.getByRole('textbox', { name: 'Escreva a palavra que falta' }), 'kavu')
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    expect(screen.getByText('Isso aí!')).toBeInTheDocument()
  })

  test('a lesson asks again what was missed, and then its cards join the daily review', async () => {
    let finished = 0
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Transporte', official: true, situation: 'transporte', card_count: 1, seen_count: 0, due_count: 0, lesson_done: false }] })
    routes['GET /api/decks/d1/cards'] = deckOf(['Hvala'])
    routes['POST /api/decks/d1/lesson'] = () => {
      finished++
      return new Response(null, { status: 204 })
    }
    // The episode of this deck was already seen.
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-02': { finished: true } }))
    const effect = vi.spyOn(effects, 'playEffect')
    open('/treinar/d1')
    await meet()
    expect(await screen.findByRole('heading', { name: 'Escreva a frase' })).toBeInTheDocument()
    expect(screen.getByText('Aula: Transporte')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('textbox', { name: 'Escreva a frase' }), 'molim')
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    expect(screen.getByText('Ela volta no fim desta parte.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))

    // Missed, so asked again, and this time right.
    await userEvent.type(await screen.findByRole('textbox', { name: 'Escreva a frase' }), 'hvala')
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(await screen.findByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
    expect(screen.getByText('Você acertou 0 de 1 de primeira.')).toBeInTheDocument()
    expect(await screen.findByText('1 ficha entrou na sua revisão diária.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir para a revisão' })).toHaveAttribute('href', '/estudar')
    expect(effect.mock.calls.flat()).toEqual(['wrong', 'right', 'finished'])
    expect(finished).toBe(1)
    expect(sent).toEqual([])
  })

  test('a finished round is counted once, and sent again if it failed', async () => {
    const rounds: Record<string, unknown>[] = []
    let down = true
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Transporte', official: true, situation: 'transporte', card_count: 1, seen_count: 0, due_count: 0, lesson_done: false }] })
    routes['GET /api/decks/d1/cards'] = deckOf(['Hvala'])
    routes['POST /api/decks/d1/lesson'] = () => new Response(null, { status: 204 })
    routes['POST /api/study/rounds'] = (init) => {
      rounds.push(JSON.parse(String(init?.body)))
      return down ? fail(500, 'internal', 'Erro') : new Response(null, { status: 204 })
    }
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-02': { finished: true } }))
    open('/treinar/d1')
    await meet()
    await userEvent.type(await screen.findByRole('textbox', { name: 'Escreva a frase' }), 'hvala')
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))

    const retry = await screen.findByRole('button', { name: 'Tentar de novo' })
    expect(screen.queryByText(/^\+\d+ XP$/)).not.toBeInTheDocument()
    down = false
    await userEvent.click(retry)
    // The phrase that was only shown is not a question.
    expect(await screen.findByText('+20 XP')).toBeInTheDocument()
    expect(rounds).toHaveLength(2)
    expect(rounds[0]).toMatchObject({ questions: 1, right: 1, best_run: 1 })
    expect(rounds[1]).toEqual(rounds[0])
  })

  test('a lesson just finished stays finished on the screen, once the server knows it', async () => {
    let lesson_done = false
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Transporte', official: true, situation: 'transporte', card_count: 1, seen_count: 0, due_count: 0, lesson_done }] })
    routes['GET /api/decks/d1/cards'] = deckOf(['Hvala'])
    routes['POST /api/decks/d1/lesson'] = () => {
      lesson_done = true
      return new Response(null, { status: 204 })
    }
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-02': { finished: true } }))
    open('/treinar/d1')
    await meet()
    await userEvent.type(await screen.findByRole('textbox', { name: 'Escreva a frase' }), 'hvala')
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(await screen.findByText('1 ficha entrou na sua revisão diária.')).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.getByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir para a revisão' })).toBeInTheDocument()
  })

  test('letters can be seen again after their lesson, and finishing it stays on the screen', async () => {
    let lesson_done = false
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Letras', official: true, situation: 'alfabeto', card_count: 1, seen_count: 0, due_count: 0, lesson_done }] })
    routes['GET /api/decks/d1/cards'] = () =>
      json(200, { id: 'd1', name: 'Letras', official: true, target_language: 'hr', cards: [card('Č č', { translation: 'Soa tch. Npr. čaj (chá)', speak_text: 'čaj' })], hidden_count: 0 })
    routes['POST /api/decks/d1/lesson'] = () => {
      lesson_done = true
      return new Response(null, { status: 204 })
    }
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-letras': { finished: true } }))
    open('/treinar/d1')
    await userEvent.click(await screen.findByRole('button', { name: 'Concluir a aula' }))
    expect(await screen.findByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(screen.getByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()

    cleanup()
    open('/treinar/d1')
    expect(await screen.findByText('Č č')).toBeInTheDocument()
  })

  test('a lesson of letters shows them, with nothing to practise', async () => {
    routes['GET /api/decks/d1/cards'] = () =>
      json(200, {
        id: 'd1',
        name: 'Letras',
        official: true,
        target_language: 'hr',
        cards: [card('Č č', { translation: 'Soa tch. Npr. čaj (chá)', speak_text: 'čaj' })],
        hidden_count: 0,
      })
    routes['POST /api/decks/d1/lesson'] = () => new Response(null, { status: 204 })
    open('/treinar/d1')
    // The lesson is getting to know the letters.
    expect(await screen.findByText('Č č')).toBeInTheDocument()
    // What is heard is the example, never the letter.
    expect(screen.getByRole('button', { name: 'Ouvir: čaj' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Concluir a aula' }))
    expect(await screen.findByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
  })

  test('an official deck whose lesson is already done runs a quick 8-question round, with an option to redo the full lesson', async () => {
    let finished = 0
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Transporte', official: true, situation: 'transporte', card_count: 10, seen_count: 10, due_count: 0, lesson_done: true }] })
    routes['GET /api/decks/d1/cards'] = deckOf([
      'Koliko košta karta?',
      'Jednu kartu, molim.',
      'Gdje je autobusna stanica?',
      'Izgubio sam se.',
      'Stanite ovdje, molim.',
      'Hvala lijepa',
      'Ide li ovaj tramvaj u centar?',
      'Možete mi pozvati taksi?',
      'Kamo ide ovaj vlak?',
      'Kada polazi autobus?',
    ])
    routes['POST /api/decks/d1/lesson'] = () => {
      finished++
      return new Response(null, { status: 204 })
    }
    open('/treinar/d1')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.queryByText('Aula: Transporte')).not.toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('max', '8')
    expect(finished).toBe(0)

    await userEvent.click(screen.getByRole('button', { name: 'Refazer a aula completa' }))
    // The full lesson starts over from its first part.
    expect(await screen.findByText('Parte 1 de 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Conheça a frase' })).toBeInTheDocument()
  })

  describe('a lesson in parts', () => {
    const fronts = ['Bok', 'Hvala', 'Molim', 'Dobro', 'Da', 'Ej', 'Ajde']
    let finished: number

    beforeEach(() => {
      finished = 0
      routes['GET /api/decks?course=pt-hr'] = () =>
        json(200, { decks: [{ id: 'd1', name: 'Transporte', official: true, situation: 'transporte', card_count: 7, seen_count: 0, due_count: 0, lesson_done: false }] })
      routes['GET /api/decks/d1/cards'] = deckOf(fronts)
      routes['POST /api/decks/d1/lesson'] = () => {
        finished++
        return new Response(null, { status: 204 })
      }
      localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-02': { finished: true } }))
    })

    /** Writes the phrase asked, which the translation names. */
    async function writeAll() {
      while (screen.queryByRole('heading', { name: 'Escreva a frase' })) {
        const front = screen.getByText(/^translation of /).textContent!.replace('translation of ', '')
        await userEvent.type(screen.getByRole('textbox', { name: 'Escreva a frase' }), front)
        await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
      }
    }

    test('only the last part finishes it, and the person goes on from where they stopped', async () => {
      open('/treinar/d1')
      expect(await screen.findByText('Parte 1 de 2')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Conheça a frase' })).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Já conheço estas frases' }))
      await writeAll()
      expect(await screen.findByRole('heading', { name: 'Parte 1 de 2 concluída!' })).toBeInTheDocument()
      expect(screen.getByText('Você acertou 4 de 4 de primeira.')).toBeInTheDocument()
      expect(finished).toBe(0)

      cleanup()
      open('/treinar/d1')
      expect(await screen.findByText('Parte 2 de 2')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: 'Já conheço estas frases' }))
      await writeAll()
      expect(await screen.findByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
      expect(await screen.findByText('7 fichas entraram na sua revisão diária.')).toBeInTheDocument()
      expect(finished).toBe(1)
      expect(localStorage.getItem('zovemse.lesson.1')).toBe('{}')
    })

    test('the next part starts showing its new phrases', async () => {
      open('/treinar/d1')
      await userEvent.click(await screen.findByRole('button', { name: 'Já conheço estas frases' }))
      await writeAll()
      await userEvent.click(await screen.findByRole('button', { name: 'Próxima parte' }))
      expect(await screen.findByText('Parte 2 de 2')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Conheça a frase' })).toBeInTheDocument()
    })

    test('when two phrases say the same, writing either is right', async () => {
      const same = { translation: 'Como você está?' }
      routes['GET /api/decks/d1/cards'] = () =>
        json(200, { id: 'd1', name: 'Transporte', official: true, target_language: 'hr', cards: [card('Bog', same), card('Zdravo', same)], hidden_count: 0 })
      open('/treinar/d1')
      await userEvent.click(await screen.findByRole('button', { name: 'Já conheço estas frases' }))
      for (let i = 0; i < 2; i++) {
        await userEvent.type(screen.getByRole('textbox', { name: 'Escreva a frase' }), 'zdravo')
        await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
        expect(screen.getByText('Isso aí!')).toBeInTheDocument()
        await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
      }
    })
  })

  test('street-only practice uses only unlocked street cards and explains when none are unlocked yet', async () => {
    let lockedFetched = 0
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, {
        decks: [{ id: 'locked', name: 'Gírias', official: true, situation: 'girias', card_count: 5, seen_count: 0, due_count: 0, lesson_done: false }],
      })
    routes['GET /api/decks/locked/cards'] = () => {
      lockedFetched++
      return json(200, { id: 'locked', name: 'Gírias', official: true, target_language: 'hr', cards: [card('Kak si, brate?')], hidden_count: 0 })
    }
    open('/treinar/rua')
    expect(await screen.findByText('Conclua uma aula com expressões de rua para liberar este treino.')).toBeInTheDocument()
    expect(lockedFetched).toBe(0)
  })

  test('street-only practice filters out neutral cards from unlocked decks', async () => {
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, {
        decks: [
          { id: 'open1', name: 'Cumprimentos', official: true, situation: 'cumprimentos', card_count: 3, seen_count: 3, due_count: 0, lesson_done: true },
          { id: 'locked', name: 'Gírias', official: true, situation: 'girias', card_count: 5, seen_count: 0, due_count: 0, lesson_done: false },
        ],
      })
    routes['GET /api/decks/open1/cards'] = () =>
      json(200, {
        id: 'open1',
        name: 'Cumprimentos',
        official: true,
        target_language: 'hr',
        cards: [
          card('Kak si?', { register: 'rua', street_equivalent: 'Como é que tu tá?' }),
          card('Ej', { register: 'rua', street_equivalent: 'Coé!' }),
          card('Dobar dan', { register: 'neutro' }),
        ],
        hidden_count: 0,
      })
    open('/treinar/rua')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('max', '2')
  })

  test('tone questions hide register tags until answered, feedback shows street details and story link, and number keys do not hijack inputs', async () => {
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-letras': { finished: true } }))
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Cumprimentos', official: true, situation: 'cumprimentos', card_count: 3, seen_count: 3, due_count: 0, lesson_done: true }] })
    routes['GET /api/decks/d1/cards'] = () =>
      json(200, {
        id: 'd1',
        name: 'Cumprimentos',
        official: true,
        target_language: 'hr',
        cards: [
          card('Drago mi je', {
            register: 'rua',
            street_equivalent: 'Prazerzão!',
            cultural_note: 'Vem junto com o aperto de mão.',
          }),
          card('Dobar dan', { register: 'neutro', translation: 'Boa tarde' }),
          card('Kako se zovete?', { register: 'neutro', translation: 'Como o senhor se chama?' }),
        ],
        hidden_count: 0,
      })
    open('/treinar/d1')
    for (let step = 0; step < 3; step++) {
      const heading = (await screen.findByRole('heading', { level: 1 })).textContent
      if (heading === 'Escolha o tom certo') {
        expect(screen.queryByText('Gíria, entre amigos')).not.toBeInTheDocument()
      }
      if (heading === 'Escreva a frase' || heading === 'Ouça e escreva' || heading === 'Complete escrevendo') {
        const input = screen.getByRole('textbox')
        await userEvent.type(input, '1')
        // Typing '1' into an input must not settle the question early.
        expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument()
        await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
      } else if (screen.queryAllByRole('listitem').length > 0 && heading !== 'Ligue os pares') {
        await userEvent.keyboard('1')
      } else {
        await answerWrong()
      }
      // If this question was about Drago mi je, rich feedback and story link appear.
      if (screen.queryByRole('button', { name: 'Ouvir: Drago mi je' })) {
        const feedback = within(screen.getByRole('status'))
        expect(feedback.getByText('Prazerzão!')).toBeInTheDocument()
        expect(feedback.getByText('Vem junto com o aperto de mão.')).toBeInTheDocument()
        expect(feedback.getByText('Gíria, entre amigos')).toBeInTheDocument()
        expect(feedback.getByRole('link', { name: 'Ver na história' })).toHaveAttribute('href', '/historia/croatia-01?passo=kat')
      }
      await userEvent.click(await screen.findByRole('button', { name: 'Continuar' }))
    }
    expect(await screen.findByRole('heading', { name: 'Treino concluído!' })).toBeInTheDocument()
  })

  test('clicking "Não sei" reveals the answer, schedules a retry in a lesson, and works on matching', async () => {
    routes['GET /api/decks?course=pt-hr'] = () =>
      json(200, { decks: [{ id: 'd1', name: 'Transporte', official: true, situation: 'transporte', card_count: 1, seen_count: 0, due_count: 0, lesson_done: false }] })
    routes['GET /api/decks/d1/cards'] = deckOf(['Hvala'])
    routes['POST /api/decks/d1/lesson'] = () => new Response(null, { status: 204 })
    localStorage.setItem('zovemse.story.1', JSON.stringify({ 'croatia-02': { finished: true } }))
    const effect = vi.spyOn(effects, 'playEffect')

    open('/treinar/d1')
    await meet()
    expect(await screen.findByRole('heading', { name: 'Escreva a frase' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Não sei' }))
    expect(screen.queryByRole('button', { name: 'Não sei' })).not.toBeInTheDocument()
    expect(screen.getByText('O certo é:')).toBeInTheDocument()
    expect(screen.getByText('Hvala')).toBeInTheDocument()
    expect(screen.getByText('Ela volta no fim desta parte.')).toBeInTheDocument()
    expect(effect).toHaveBeenCalledWith('wrong')

    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    // Comes back at the end of the lesson.
    await userEvent.type(await screen.findByRole('textbox', { name: 'Escreva a frase' }), 'hvala')
    await userEvent.click(screen.getByRole('button', { name: 'Conferir' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(await screen.findByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
    expect(screen.getByText('Você acertou 0 de 1 de primeira.')).toBeInTheDocument()

    // Also works on matching rounds, locking the tiles and showing the pairs.
    cleanup()
    routes['GET /api/decks/d2/cards'] = () =>
      json(200, {
        id: 'd2',
        name: 'Minhas fichas',
        official: false,
        target_language: 'hr',
        cards: ['Jedan', 'Dva', 'Tri', 'Četiri'].map((f) => card(f)),
        hidden_count: 0,
      })
    open('/treinar/d2')
    for (;;) {
      const heading = (await screen.findByRole('heading', { level: 1 })).textContent
      await userEvent.click(screen.getByRole('button', { name: 'Não sei' }))
      if (heading === 'Ligue os pares') {
        const feedback = within(screen.getByRole('status'))
        expect(feedback.getByText('O certo é:')).toBeInTheDocument()
        expect(feedback.getByText('Jedan')).toBeInTheDocument()
        break
      }
      await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    }
  })
})

describe('progress', () => {
  beforeEach(() => {
    routes['GET /api/me'] = () => json(200, me)
    routes['GET /api/study/stats'] = () =>
      json(200, {
        streak: 2,
        studied_today: true,
        answers_today: 12,
        right_today: 10,
        total_answers: 40,
        total_right: 30,
        known_cards: 3,
        days_studied: 5,
        best_streak: 4,
        best_day: 12,
        ...noRounds,
      })
  })

  test('shows the level, the goal of the day and the badges, all from the answers', async () => {
    let saved = me
    routes['GET /api/me'] = () => json(200, saved)
    routes['PATCH /api/me/settings'] = (init) => {
      saved = { ...me, settings: { ...saved.settings, ...JSON.parse(String(init?.body)) } }
      return json(200, saved.settings)
    }
    // The old address still works.
    open('/progresso')
    // 30 right and 10 wrong answers: 320 points, level 3 with 20 of 300.
    expect(await screen.findByRole('heading', { name: /Nível 3/ })).toBeInTheDocument()
    expect(screen.getAllByText('Faltam 280 XP para o próximo nível').length).toBeGreaterThan(0)
    expect(screen.getByText('12 de 20 respostas hoje')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: '10' }))
    expect(await screen.findByText('Meta de hoje cumprida!')).toBeInTheDocument()
    await waitFor(() => expect(sentTo('/api/me/settings')).toEqual({ daily_goal: 10 }))
    await userEvent.click(screen.getByRole('link', { name: 'Missões' }))
    expect(await screen.findByRole('heading', { name: 'Conquistas' })).toBeInTheDocument()
    const earned = screen.getAllByRole('listitem').filter((li) => li.dataset.earned === 'true')
    expect(earned.map((li) => li.querySelector('strong')?.textContent)).toEqual(['Primeiro passo', 'Três dias seguidos', 'Meta cumprida'])
  })

  test('who edits the profile is told what friends see', async () => {
    open('/perfil')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar perfil' }))
    expect(screen.getByText('Todo mundo com conta vê seu @usuário, nome, avatar, língua que estuda, mês em que entrou, sequência, nível, conquistas e publicações. Sua foto, só os amigos veem. Motivo e meta, só você vê.')).toBeInTheDocument()
  })

  test('the goal kept on the device counts until one is chosen in the account', async () => {
    localStorage.setItem('zovemse.goal', '50')
    open('/perfil')
    expect(await screen.findByText('12 de 50 respostas hoje')).toBeInTheDocument()
    cleanup()
    routes['GET /api/me'] = () => json(200, { ...me, settings: { ...me.settings, daily_goal: 30 } })
    open('/perfil')
    expect(await screen.findByText('12 de 30 respostas hoje')).toBeInTheDocument()
  })

  test('the profile gets a name, a face and a reason, and the home page says hello', async () => {
    let saved = me
    routes['GET /api/me'] = () => json(200, saved)
    routes['PATCH /api/me/settings'] = (init) => {
      saved = { ...me, settings: { ...saved.settings, ...JSON.parse(String(init?.body)) } }
      return json(200, saved.settings)
    }
    open('/perfil')
    expect(await screen.findByRole('heading', { name: 'Personalize seu perfil' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Editar perfil' }))
    // Until one is chosen, it is a figure without a face.
    expect(screen.getByRole('radio', { name: 'Sem personagem' })).toBeChecked()
    expect(document.querySelector('header [data-avatar="plain"]')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/Nome ou apelido/), ' Ana ')
    await userEvent.click(screen.getByRole('radio', { name: 'Archie' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Azul' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Para viajar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByRole('heading', { name: 'Ana' })).toBeInTheDocument()
    expect(sentTo('/api/me/settings')).toEqual({ display_name: 'Ana', avatar: 'archie', avatar_color: 'blue', reason: 'travel', country: '', bio: '', languages: [], interests: [] })
    expect(screen.getByText('Croata · Para viajar')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Aprender' }))
    expect(await screen.findByText('Oi, Ana!')).toBeInTheDocument()
    expect(document.querySelector('nav [data-avatar="plain"]')).not.toBeInTheDocument()

    // The plain figure can come back, reaching profile from the header menu.
    await userEvent.click(screen.getByRole('button', { name: 'Perfil' }))
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Perfil' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Editar perfil' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Sem personagem' }))
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(sentTo('/api/me/settings')).toMatchObject({ avatar: '' }))
    await waitFor(() => expect(document.querySelector('header [data-avatar="plain"]')).toBeInTheDocument())
  })

  test('a photo takes the place of the character, small, until it is removed', async () => {
    const small = new Blob(['small'], { type: 'image/jpeg' })
    vi.spyOn(photo, 'shrink').mockResolvedValue(small)
    URL.createObjectURL = () => 'blob:photo'
    URL.revokeObjectURL = () => {}
    routes['GET /api/me'] = () => json(200, me)
    routes['PUT /api/me/photo'] = () => json(200, { ...me.settings, avatar_photo: 'v1' })
    routes['DELETE /api/me/photo'] = () => json(200, me.settings)
    open('/perfil')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar perfil' }))
    const input = screen.getByLabelText('Enviar foto', { selector: 'input' })
    const chosen = () => document.querySelector('img[src="blob:photo"]')!

    // Too heavy: it never leaves the device.
    const heavy = new File(['x'], 'heavy.jpg', { type: 'image/jpeg' })
    Object.defineProperty(heavy, 'size', { value: 10 * 1024 * 1024 + 1 })
    await userEvent.upload(input, heavy)
    expect(screen.getByText('A foto pode ter até 10 MB. Escolha uma menor.')).toBeInTheDocument()

    // A format this browser does not know.
    await userEvent.upload(input, new File(['x'], 'odd.jpg', { type: 'image/jpeg' }))
    fireEvent.error(chosen())
    expect(screen.getByText(/Tente uma em JPG ou PNG/)).toBeInTheDocument()

    await userEvent.upload(input, new File(['x'], 'me.jpg', { type: 'image/jpeg' }))
    expect(screen.queryByText(/Tente uma em JPG ou PNG/)).not.toBeInTheDocument()
    const img = chosen()
    Object.defineProperty(img, 'naturalWidth', { value: 400 })
    Object.defineProperty(img, 'naturalHeight', { value: 300 })
    fireEvent.load(img)
    await userEvent.click(screen.getByRole('button', { name: 'Salvar foto' }))
    await waitFor(() => expect(document.querySelectorAll('img[src="/api/me/photo?v=v1"]').length).toBeGreaterThan(1))
    const sent = fetchMock.mock.calls.find(([url]) => url === '/api/me/photo')![1]!
    expect(sent.body).toBe(small)
    expect(sent.headers).toMatchObject({ 'Content-Type': 'image/jpeg' })
    expect(sent.keepalive).toBe(false)
    expect(screen.queryByRole('radio', { name: 'Kat' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Remover foto' }))
    expect(await screen.findByRole('radio', { name: 'Sem personagem' })).toBeChecked()
    expect(document.querySelector('img[src^="/api/me/photo"]')).toBeNull()
  })

  test('a profile that was not saved stays open, with what was written', async () => {
    routes['PATCH /api/me/settings'] = () => json(422, { error: { code: 'invalid_name', message: 'x' } })
    open('/perfil')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar perfil' }))
    await userEvent.type(screen.getByLabelText(/Nome ou apelido/), 'Ana')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Use um nome de até 40 letras.')).toBeInTheDocument()
    expect(screen.getByLabelText(/Nome ou apelido/)).toHaveValue('Ana')
  })

  test('with no mistakes lately, there is nothing to practise again', async () => {
    routes['GET /api/study/mistakes?course=pt-hr'] = () => json(200, { cards: [] })
    open('/treinar/erros')
    expect(await screen.findByText('Nenhum erro nos últimos 30 dias. Muito bem!')).toBeInTheDocument()
  })

  test('users pick a username, send friend requests and accept incoming ones', async () => {
    let saved = me
    let state = {
      friends: [] as Record<string, unknown>[],
      incoming: [
        {
          id: 'u2',
          username: 'luka_zg',
          display_name: 'Luka',
          avatar: 'kat',
          avatar_color: 'blue',
          avatar_photo: null,
          course_code: 'hr-pt',
          since: '2026-12-20T00:00:00Z',
        },
      ],
      outgoing: [] as Record<string, unknown>[],
      blocked: [] as Record<string, unknown>[],
    }
    routes['GET /api/me'] = () => json(200, saved)
    routes['GET /api/friends'] = () => json(200, state)
    routes['PUT /api/me/username'] = (init) => {
      const { username } = JSON.parse(String(init?.body))
      saved = { ...saved, settings: { ...saved.settings, username, username_changed_at: '2026-12-20T00:00:00Z' } }
      return json(200, saved.settings)
    }
    routes['POST /api/friends/requests'] = () => {
      state = {
        ...state,
        outgoing: [
          {
            id: 'u3',
            username: 'marta_sp',
            display_name: '',
            avatar: '',
            avatar_color: '',
            avatar_photo: null,
            course_code: '',
            since: '2026-12-20T00:00:00Z',
          },
        ],
      }
      return json(201, { status: 'pending' })
    }
    routes['POST /api/friends/u2/accept'] = () => {
      state = {
        ...state,
        incoming: [],
        friends: [{ ...state.incoming[0], avatar_photo: 'p2' }],
      }
      return new Response(null, { status: 204 })
    }

    open('/amigos')
    // Choose a unique @username first.
    const inputs = await screen.findAllByLabelText('Nome de usuário')
    await userEvent.type(inputs[0], 'Ana_SP')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar usuário' }))
    expect(await screen.findByText('@ana_sp')).toBeInTheDocument()
    expect(sentTo('/api/me/username')).toEqual({ username: 'ana_sp' })

    // Send a friend request by @username.
    await userEvent.type(screen.getByLabelText('Nome de usuário'), 'marta_sp')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }))
    expect(await screen.findByText('Pedido de amizade enviado!')).toBeInTheDocument()
    expect(sentTo('/api/friends/requests')).toEqual({ username: 'marta_sp' })

    // Accept an incoming request and see their photo.
    await userEvent.click(screen.getByRole('button', { name: 'Aceitar' }))
    await waitFor(() => expect(document.querySelector('img[src="/api/users/u2/photo?v=p2"]')).toBeInTheDocument())

    // Open chat with the accepted friend, read incoming messages and send a reply.
    let markedRead = false
    const chatMessages = [
      { id: 'm1', sender_id: 'u2', recipient_id: '1', body: 'Bok!', created_at: '2026-12-20T12:00:00Z', read_at: null },
    ]
    routes['GET /api/messages/u2'] = () => json(200, { messages: chatMessages })
    routes['POST /api/messages/u2/read'] = () => {
      markedRead = true
      return new Response(null, { status: 204 })
    }
    routes['POST /api/messages/u2'] = (init) => {
      const { body } = JSON.parse(String(init?.body))
      const created = { id: 'm2', sender_id: '1', recipient_id: 'u2', body, created_at: '2026-12-20T12:01:00Z', read_at: null }
      chatMessages.push(created)
      return json(201, created)
    }

    await userEvent.click(screen.getByRole('link', { name: /Luka/ }))
    expect(await screen.findByText('Bok!')).toBeInTheDocument()
    await waitFor(() => expect(markedRead).toBe(true))
    await userEvent.type(screen.getByPlaceholderText('Escreva uma mensagem…'), 'Oi, tudo bem?')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(await screen.findByText('Oi, tudo bem?')).toBeInTheDocument()
  })
})

describe('the chat', () => {
  const luka = {
    id: 'u2',
    username: 'luka_zg',
    display_name: 'Luka',
    avatar: 'kat',
    avatar_color: 'blue',
    avatar_photo: null,
    course_code: 'hr-pt',
    since: '2026-12-01T00:00:00Z',
  }
  const marta = { ...luka, id: 'u3', username: 'marta_sp', display_name: 'Marta' }
  const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).toISOString()
  /** Message number `n`, from Luka unless it says otherwise. */
  const said = (n: number, by = 'u2', created_at = at(21, 8, n)) => ({
    id: `m${n}`,
    sender_id: by,
    recipient_id: by === 'u2' ? '1' : 'u2',
    body: `mensagem ${n}`,
    created_at,
    read_at: at(21, 12),
  })
  const page = (first: number, last: number, more: boolean) => () =>
    json(200, { messages: Array.from({ length: last - first + 1 }, (_, i) => said(first + i)), more })
  const chatWith = (friends: object[], incoming: object[] = []) => () => json(200, { friends, incoming, outgoing: [], blocked: [] })
  const field = () => screen.getByPlaceholderText('Escreva uma mensagem…')
  /** What happens every few seconds, while the chat is open. */
  const poll = (client: QueryClient) => act(() => client.refetchQueries({ queryKey: ['account', 'messages', 'u2'] }))

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 21, 13) })
    routes['GET /api/me'] = () => json(200, me)
    routes['GET /api/friends'] = chatWith([luka])
    routes['GET /api/messages/u2'] = page(1, 1, false)
    routes['GET /api/messages/u3'] = () => json(200, { messages: [], more: false })
  })
  afterEach(() => void vi.useRealTimers())

  test('follows the new messages, even after a hundred, and brings the older ones without losing the place', async () => {
    // Nothing has a size in these tests, so each message is 50 pixels tall.
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
      return this.querySelectorAll('li p').length * 50
    })
    routes['GET /api/messages/u2'] = page(11, 110, true)
    const client = open('/amigos/u2')
    await screen.findByText('mensagem 110')
    const board = screen.getByRole('log', { name: 'Mensagens' })
    expect(board.scrollTop).toBe(100 * 50)

    routes['GET /api/messages/u2'] = page(12, 111, true)
    await poll(client)
    expect(await screen.findByText('mensagem 111')).toBeInTheDocument()
    expect(board.scrollTop).toBe(101 * 50)

    board.scrollTop = 0
    fireEvent.scroll(board)
    const older = screen.getByRole('button', { name: 'Ver mensagens anteriores' })
    await userEvent.click(older)
    expect(await within(older.parentElement!).findByText(/Sem conexão com o servidor/)).toBeInTheDocument()
    routes['GET /api/messages/u2?before=m11'] = page(1, 10, false)
    await userEvent.click(older)
    expect(await screen.findByText('mensagem 1')).toBeInTheDocument()
    expect(board.scrollTop).toBe(10 * 50)
    expect(screen.queryByRole('button', { name: 'Ver mensagens anteriores' })).not.toBeInTheDocument()

    // Who is reading the older ones is not taken away from them.
    routes['GET /api/messages/u2'] = page(13, 112, true)
    await poll(client)
    expect(await screen.findByText('mensagem 112')).toBeInTheDocument()
    expect(board.scrollTop).toBe(10 * 50)
  })

  test('the field keeps the focus, and what is typed while a message is on its way', async () => {
    let arrive!: (answer: Response) => void
    routes['POST /api/messages/u2'] = () => new Promise<Response>((done) => (arrive = done))
    open('/amigos/u2')
    await screen.findByText('mensagem 1')
    await userEvent.type(field(), 'Oi!{Enter}')
    // It already shows in the chat.
    expect(await screen.findByText('Oi!', { selector: 'li p' })).toBeInTheDocument()
    expect(field()).toHaveValue('')
    expect(field()).toHaveFocus()
    await userEvent.keyboard('Tudo bem?')
    await act(async () => arrive(json(201, { ...said(2, '1'), body: 'Oi!' })))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Enviar' })).toBeEnabled())
    expect(screen.getAllByText('Oi!', { selector: 'li p' })).toHaveLength(1)
    expect(field()).toHaveValue('Tudo bem?')
    // The button gives the focus back to the field.
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }))
    expect(field()).toHaveFocus()
  })

  test('a message that did not go comes back to the field, and sending it again is safe', async () => {
    open('/amigos/u2')
    await screen.findByText('mensagem 1')
    await userEvent.type(field(), 'Oi!{Enter}')
    expect(await screen.findByText(/Sem conexão com o servidor/)).toBeInTheDocument()
    expect(field()).toHaveValue('Oi!')
    expect(screen.queryByText('Oi!', { selector: 'li p' })).not.toBeInTheDocument()

    // The server may have kept the first one, and knows it by the same id.
    const first = sentTo('/api/messages/u2')
    routes['POST /api/messages/u2'] = () => json(201, { ...said(2, '1'), body: 'Oi!' })
    await userEvent.type(field(), '{Enter}')
    await waitFor(() => expect(field()).toHaveValue(''))
    expect(await screen.findByText('Oi!', { selector: 'li p' })).toBeInTheDocument()
    expect(sentTo('/api/messages/u2')).toEqual(first)

    // The same words later on are another message.
    routes['POST /api/messages/u2'] = () => json(201, { ...said(3, '1'), body: 'Oi!' })
    await userEvent.type(field(), 'Oi!{Enter}')
    await waitFor(() => expect(screen.getAllByText('Oi!', { selector: 'li p' })).toHaveLength(2))
    expect(sentTo('/api/messages/u2').client_id).not.toBe(first.client_id)
  })

  test('a moment without connection does not lock the field, but the end of the friendship does', async () => {
    const client = open('/amigos/u2')
    await screen.findByText('mensagem 1')
    delete routes['GET /api/messages/u2']
    await poll(client)
    expect(await screen.findByText(/Sem conexão com o servidor/)).toBeInTheDocument()
    expect(screen.getByText('mensagem 1')).toBeInTheDocument()
    expect(field()).toBeEnabled()

    routes['GET /api/messages/u2'] = () => fail(404, 'not_found', 'Não encontramos essa conversa.')
    await poll(client)
    expect(await screen.findByText('Não encontramos essa conversa.')).toBeInTheDocument()
    expect(field()).toBeDisabled()
  })

  test('tells the day of the messages, and not only the hour', async () => {
    const messages = [said(1, 'u2', at(18, 9)), said(2, '1', at(20, 22, 30)), said(3, 'u2', at(20, 22, 31)), said(4, 'u2', at(21, 8, 5))]
    routes['GET /api/messages/u2'] = () => json(200, { messages, more: false })
    routes['GET /api/friends'] = chatWith([{ ...luka, last_message: { body: 'até!', created_at: at(20, 22, 31), mine: false } }])
    open('/amigos/u2')
    const list = (await screen.findByText('mensagem 1')).closest('ol')!
    expect(within(list).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      '18 de dezembro',
      'mensagem 109:00',
      'ontem',
      'mensagem 222:30',
      'mensagem 322:31',
      'hoje',
      'mensagem 408:05',
    ])
    expect(within(screen.getByRole('link', { name: /Luka/ })).getByText('ontem')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Mensagens' }))
    for (const link of screen.getAllByRole('link', { name: /Luka/ })) expect(within(link).getByText('ontem')).toBeInTheDocument()
  })

  test('removing or blocking a friend asks first', async () => {
    routes['GET /api/friends'] = chatWith([luka, marta])
    routes['DELETE /api/friends/u2'] = () => new Response(null, { status: 204 })
    routes['POST /api/friends/u3/block'] = () => new Response(null, { status: 204 })
    const changes = () => fetchMock.mock.calls.filter(([url, init]) => url.startsWith('/api/friends/') && init?.method !== 'GET').map(([url]) => url)
    open('/amigos/u2')
    await userEvent.click(await screen.findByRole('button', { name: 'Remover' }))
    expect(screen.getByText(/^Remover Luka dos seus amigos\?/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByText(/^Remover Luka/)).not.toBeInTheDocument()

    // The question is about Luka, and does not follow to the chat with Marta.
    await userEvent.click(screen.getByRole('button', { name: 'Remover' }))
    await userEvent.click(screen.getByRole('link', { name: /Marta/ }))
    expect(await screen.findByRole('heading', { name: 'Marta' })).toBeInTheDocument()
    expect(screen.queryByText(/dos seus amigos\?/)).not.toBeInTheDocument()
    expect(changes()).toEqual([])

    await userEvent.click(screen.getByRole('button', { name: 'Bloquear' }))
    expect(screen.getByText(/^Bloquear Marta\?/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Bloquear' }))
    await waitFor(() => expect(changes()).toEqual(['/api/friends/u3/block']))

    await userEvent.click(await screen.findByRole('link', { name: /Luka/ }))
    await userEvent.click(await screen.findByRole('button', { name: 'Remover' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remover' }))
    await waitFor(() => expect(changes()).toEqual(['/api/friends/u3/block', '/api/friends/u2']))
  })

  test('blocking who asks to be a friend asks first', async () => {
    routes['GET /api/friends'] = chatWith([], [luka, marta])
    routes['POST /api/friends/u3/block'] = () => new Response(null, { status: 204 })
    open('/amigos')
    const ask = (await screen.findByText('Marta')).closest('li')!
    await userEvent.click(within(ask).getByRole('button', { name: 'Bloquear' }))
    expect(within(ask).getByText(/^Bloquear Marta\?/)).toBeInTheDocument()
    expect(within(ask).queryByRole('button', { name: 'Aceitar' })).not.toBeInTheDocument()
    await userEvent.click(within(ask).getByRole('button', { name: 'Cancelar' }))
    expect(within(ask).getByRole('button', { name: 'Aceitar' })).toBeInTheDocument()
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/block'))).toEqual([])

    await userEvent.click(within(ask).getByRole('button', { name: 'Bloquear' }))
    await userEvent.click(within(ask).getByRole('button', { name: 'Bloquear' }))
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/block')).map(([url]) => url)).toEqual(['/api/friends/u3/block']))
  })
})
