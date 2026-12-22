import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { App } from '../App'
import type { Post } from '../api/feed'

const settings = {
  course_code: 'pt-hr',
  show_profanity: false,
  theme: 'system',
  display_name: 'Ana',
  avatar: '',
  avatar_color: '',
  daily_goal: null,
  avatar_photo: null,
  username: 'ana_sp' as string | null,
  username_changed_at: null,
  feed_accepted: true,
}

const me = (changes: Partial<typeof settings> = {}) => ({ id: '1', email: 'ana@exemplo.com', settings: { ...settings, ...changes } })

const post = (id: string, body: string, changes: Partial<Post> = {}): Post => ({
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

const page = (posts: Post[], next: string | null = null) => ({ posts, next, newest: posts.length ? `after-${posts[0].id}` : null })

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const fail = (status: number, code: string) => json(status, { error: { code, message: code } })
const noContent = () => new Response(null, { status: 204 })

/** Answers each "METHOD /path" with the given response. */
let routes: Record<string, (init?: RequestInit) => Response | Promise<Response>>
const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
  const route = routes[`${init?.method} ${url}`]
  if (!route) throw new TypeError('network error')
  return route(init)
})

const callsTo = (request: string) => fetchMock.mock.calls.filter(([url, init]) => `${init?.method} ${url}` === request)
const bodiesTo = (request: string) => callsTo(request).map(([, init]) => JSON.parse(String(init?.body)))

beforeEach(() => {
  localStorage.clear()
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
  routes = {
    'GET /api/me': () => json(200, me()),
    'GET /api/courses': () => json(200, { courses: [] }),
    'GET /api/friends': () => json(200, { friends: [], incoming: [], outgoing: [], blocked: [] }),
    'GET /api/feed': () => json(200, page([post('p1', 'Ma daj!')])),
    'GET /api/feed/new?since=after-p1': () => json(200, { count: 0 }),
  }
})

afterEach(() => vi.useRealTimers())

function open(path = '/feed') {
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

const draft = () => screen.findByRole('textbox', { name: 'Sua publicação' })
const publish = () => userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
const bodies = () => screen.queryAllByRole('article').map((article) => article.querySelector('p[lang]')?.textContent)

describe('publishing', () => {
  test('the new post goes to the top and the field is emptied', async () => {
    routes['POST /api/feed'] = () => json(201, post('p2', 'Kak si?', { mine: true }))
    open()
    await screen.findByText('Ma daj!')
    await userEvent.type(await draft(), 'Kak si?')
    expect(screen.getByText('7/280')).toBeInTheDocument()
    await publish()

    await waitFor(() => expect(bodies()).toEqual(['Kak si?', 'Ma daj!']))
    expect(await draft()).toHaveValue('')
    expect(bodiesTo('POST /api/feed')).toEqual([{ client_id: expect.any(String), body: 'Kak si?', language: 'hr', topic: 'chat', swearing: false }])
  })

  test('after a failure the text stays, and trying again sends the same client_id', async () => {
    let tries = 0
    routes['POST /api/feed'] = () => (++tries === 1 ? fail(500, 'internal') : json(201, post(`p${tries}0`, 'Kak si?', { mine: true })))
    open()
    await userEvent.type(await draft(), 'Kak si?')
    await publish()
    expect(await screen.findByText('Algo deu errado do nosso lado. Tente de novo em instantes.')).toBeInTheDocument()
    expect(await draft()).toHaveValue('Kak si?')

    await publish()
    await waitFor(async () => expect(await draft()).toHaveValue(''))
    await userEvent.type(await draft(), 'Bok')
    await publish()
    await waitFor(() => expect(bodiesTo('POST /api/feed')).toHaveLength(3))
    const [first, second, third] = bodiesTo('POST /api/feed').map((body) => body.client_id)
    expect(second).toBe(first)
    expect(third).not.toBe(first)
  })

  test('a draft changed after a failure is another post, with another client_id', async () => {
    routes['POST /api/feed'] = () => fail(500, 'internal')
    open()
    const tried = async (times: number) => {
      await publish()
      await waitFor(() => expect(bodiesTo('POST /api/feed')).toHaveLength(times))
      await screen.findByText('Algo deu errado do nosso lado. Tente de novo em instantes.')
    }
    await userEvent.type(await draft(), 'Kak si?')
    await tried(1)
    await userEvent.type(await draft(), ' Dobro?')
    await tried(2)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tem palavrão' }))
    await tried(3)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Assunto' }), 'culture')
    await tried(4)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Língua da publicação' }), 'it')
    await tried(5)
    await tried(6)

    const ids = bodiesTo('POST /api/feed').map((body) => body.client_id)
    expect(new Set(ids.slice(0, 5)).size).toBe(5)
    expect(ids[5]).toBe(ids[4])
  })

  test('language, topic and swearing go with the post, which may belong to another tab', async () => {
    routes['GET /api/feed?language=hr'] = () => json(200, page([post('p1', 'Ma daj!')]))
    routes['GET /api/feed/new?language=hr&since=after-p1'] = () => json(200, { count: 0 })
    routes['POST /api/feed'] = () => json(201, post('p2', 'Che!', { language: 'es-AR', mine: true }))
    open('/feed?lingua=hr')
    await screen.findByText('Ma daj!')
    await userEvent.click(await draft())
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Língua da publicação' }), 'es-AR')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Assunto' }), 'culture')
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tem palavrão' }))
    await userEvent.type(await draft(), 'Che!')
    await publish()

    expect(await screen.findByText('Publicado na aba Espanhol.')).toBeInTheDocument()
    expect(bodies()).toEqual(['Ma daj!'])
    expect(bodiesTo('POST /api/feed')[0]).toMatchObject({ language: 'es-AR', topic: 'culture', swearing: true })
  })

  test('nothing empty or over 280 letters can be sent', async () => {
    open()
    await userEvent.click(await draft())
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeDisabled()
    await userEvent.paste('é'.repeat(280))
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeEnabled()
    await userEvent.paste('😂')
    expect(screen.getByText('281/280')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeDisabled()
  })

  test('the first time, a notice asks for the age and says who sees, and then sends the draft', async () => {
    routes['GET /api/me'] = () => json(200, me({ feed_accepted: false }))
    routes['PUT /api/me/feed-terms'] = noContent
    routes['POST /api/feed'] = () => json(201, post('p2', 'Kak si?', { mine: true }))
    open()
    await userEvent.type(await draft(), 'Kak si?')
    await publish()
    const notice = screen.getByRole('group', { name: /16 anos/ })
    expect(notice).toHaveTextContent('Todo mundo com conta no app vai ver')
    expect(notice).toHaveTextContent('A foto continua só para amigos')

    await userEvent.click(within(notice).getByRole('button', { name: 'Cancelar' }))
    expect(await draft()).toHaveValue('Kak si?')
    expect(callsTo('POST /api/feed')).toHaveLength(0)

    await publish()
    await userEvent.click(screen.getByRole('button', { name: 'Tenho 16 anos ou mais' }))
    expect(await screen.findByText('Kak si?', { selector: 'p[lang]' })).toBeInTheDocument()
    expect(callsTo('PUT /api/me/feed-terms')).toHaveLength(1)
    // Accepted once, the notice does not come back.
    await userEvent.type(await draft(), 'Bok')
    await publish()
    expect(screen.queryByRole('group', { name: /16 anos/ })).not.toBeInTheDocument()
  })

  test('the notice also shows when the server says the terms were not accepted', async () => {
    routes['POST /api/feed'] = () => fail(422, 'feed_terms_required')
    open()
    await userEvent.type(await draft(), 'Kak si?')
    await publish()
    expect(await screen.findByRole('group', { name: /16 anos/ })).toBeInTheDocument()
    expect(await draft()).toHaveValue('Kak si?')
  })

  test('who has no @username is asked to pick one', async () => {
    routes['GET /api/me'] = () => json(200, me({ username: null }))
    routes['PUT /api/me/username'] = () => json(200, { ...settings, username: 'ana_nova' })
    open()
    await userEvent.type(await draft(), 'Kak si?')
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeDisabled()
    await userEvent.type(screen.getByLabelText('Nome de usuário'), 'ana_nova')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar usuário' }))
    await waitFor(() => expect(screen.queryByLabelText('Nome de usuário')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Publicar' })).toBeEnabled()
    expect(await draft()).toHaveValue('Kak si?')
  })

  test('the rules are beside the field', async () => {
    open()
    await userEvent.click(await draft())
    await userEvent.click(screen.getByText('Regras'))
    expect(screen.getByText('A partir de 16 anos.')).toBeInTheDocument()
    expect(screen.getByText('Uma pessoa lê as denúncias.')).toBeInTheDocument()
  })
})

describe('reading', () => {
  test('new posts are announced, and the list only changes when asked', async () => {
    let fresh = false
    routes['GET /api/feed'] = () => json(200, page(fresh ? [post('p2', 'Nova'), post('p1', 'Ma daj!')] : [post('p1', 'Ma daj!')]))
    routes['GET /api/feed/new?since=after-p1'] = () => {
      fresh = true
      return json(200, { count: 3 })
    }
    routes['GET /api/feed/new?since=after-p2'] = () => json(200, { count: 0 })
    open()
    const banner = await screen.findByRole('button', { name: '3 publicações novas' })
    expect(bodies()).toEqual(['Ma daj!'])
    await userEvent.click(banner)
    await waitFor(() => expect(bodies()).toEqual(['Nova', 'Ma daj!']))
    expect(screen.queryByRole('button', { name: /publicações novas/ })).not.toBeInTheDocument()
  })

  test('an empty feed invites to write, and notices the first post', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    let posts: Post[] = []
    routes['GET /api/feed'] = () => json(200, page(posts))
    open()
    expect(await screen.findByText('Ainda não há publicações aqui. Que tal escrever a primeira?')).toBeInTheDocument()
    posts = [post('p1', 'Primeira')]
    await act(() => vi.advanceTimersByTimeAsync(31_000))
    const banner = await screen.findByRole('button', { name: '1 publicação nova' })
    expect(bodies()).toEqual([])
    await userEvent.click(banner)
    await waitFor(() => expect(bodies()).toEqual(['Primeira']))
  })

  test('more posts come page by page', async () => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Ma daj!')], 'c1'))
    routes['GET /api/feed?cursor=c1'] = () => json(200, page([post('p0', 'Antiga')]))
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'Ver mais' }))
    await waitFor(() => expect(bodies()).toEqual(['Ma daj!', 'Antiga']))
    expect(screen.queryByRole('button', { name: 'Ver mais' })).not.toBeInTheDocument()
  })

  test('the Croatian tab only asks for Croatian', async () => {
    routes['GET /api/feed?language=hr'] = () => json(200, page([]))
    open()
    const tabs = await screen.findByRole('navigation', { name: 'Línguas' })
    expect(within(tabs).getAllByRole('link').map((tab) => tab.textContent)).toEqual(['Tudo', 'Croata', 'Português', 'Espanhol', 'Italiano', 'Inglês', 'Japonês', 'Francês'])
    expect(within(tabs).getByRole('link', { name: 'Tudo' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(tabs).getByRole('link', { name: 'Croata' }))
    await waitFor(() => expect(callsTo('GET /api/feed?language=hr').length).toBeGreaterThan(0))
    expect(within(tabs).getByRole('link', { name: 'Croata' })).toHaveAttribute('aria-current', 'page')
  })

  test('a post shows who wrote it and what about, as plain text', async () => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', '<b>oi</b>\nhttps://exemplo.com', { replies: 2, hidden: true })]))
    open()
    const article = await screen.findByRole('article')
    const text = article.querySelector('p[lang]')!
    expect(text.textContent).toBe('<b>oi</b>\nhttps://exemplo.com')
    expect(text).toHaveAttribute('lang', 'hr')
    expect(article.querySelector('b')).toBeNull()
    expect(text.querySelector('a')).toBeNull()
    expect(within(article).getByRole('link')).toHaveAttribute('href', '/pessoa/bia_rj')
    expect(article).toHaveTextContent('Bia')
    expect(article).toHaveTextContent('@bia_rj')
    expect(article).toHaveTextContent('Gíria')
    expect(article).toHaveTextContent('Em análise: só você vê')
    expect(within(article).getByRole('button', { name: /^Curtir/ })).toBeDisabled()
    expect(within(article).getByRole('button', { name: '2 respostas' })).toBeInTheDocument()
  })

  test('swearing stays covered until touched', async () => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Jebiga', { swearing: true })]))
    open()
    const cover = await screen.findByRole('button', { name: 'Tem palavrão. Tocar para ver' })
    expect(screen.queryByText('Jebiga')).not.toBeInTheDocument()
    await userEvent.click(cover)
    expect(screen.getByText('Jebiga')).toBeInTheDocument()
  })

  test('swearing is open for who asked to see it', async () => {
    routes['GET /api/me'] = () => json(200, me({ show_profanity: true }))
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Jebiga', { swearing: true })]))
    open()
    expect(await screen.findByText('Jebiga')).toBeInTheDocument()
  })
})

describe('liking', () => {
  const like = () => screen.getByRole('button', { name: /^Curtir/ })

  test('the heart changes at once and goes back if it fails', async () => {
    let answer!: (response: Response) => void
    routes['PUT /api/posts/p1/like'] = () => new Promise((resolve) => (answer = resolve))
    open()
    await screen.findByText('Ma daj!')
    await userEvent.click(like())
    await waitFor(() => expect(like()).toHaveAttribute('aria-pressed', 'true'))
    expect(like()).toHaveAccessibleName('Curtir: 1 curtida')
    await act(async () => answer(fail(500, 'internal')))
    await waitFor(() => expect(like()).toHaveAttribute('aria-pressed', 'false'))
    expect(like()).toHaveAccessibleName('Curtir: 0 curtidas')
    expect(screen.getByText('Algo deu errado do nosso lado. Tente de novo em instantes.')).toBeInTheDocument()
  })

  test('quick taps are sent in turn and end in the last one', async () => {
    const answers: ((response: Response) => void)[] = []
    const wait = () => new Promise<Response>((resolve) => answers.push(resolve))
    routes['PUT /api/posts/p1/like'] = wait
    routes['DELETE /api/posts/p1/like'] = wait
    open()
    await screen.findByText('Ma daj!')
    await userEvent.click(like())
    await userEvent.click(like())
    await userEvent.click(like())
    await waitFor(() => expect(like()).toHaveAttribute('aria-pressed', 'true'))
    for (let i = 0; i < 3; i++) {
      await waitFor(() => expect(answers).toHaveLength(i + 1))
      await act(async () => answers[i](json(200, { likes: i === 1 ? 0 : 1, liked: i !== 1 })))
      expect(like()).toHaveAttribute('aria-pressed', 'true')
    }
    expect(fetchMock.mock.calls.map(([, init]) => init?.method).filter((method) => method !== 'GET')).toEqual(['PUT', 'DELETE', 'PUT'])
  })

  test('when the last of two taps fails, the heart shows what the server kept', async () => {
    routes['PUT /api/posts/p1/like'] = () => json(200, { likes: 1, liked: true })
    routes['DELETE /api/posts/p1/like'] = () => fail(429, 'rate_limited')
    open()
    await screen.findByText('Ma daj!')
    await userEvent.click(like())
    await userEvent.click(like())
    await waitFor(() => expect(like()).toHaveAttribute('aria-pressed', 'true'))
    expect(like()).toHaveAccessibleName('Curtir: 1 curtida')
  })
})

describe('focus, and what the review found', () => {
  const like = () => screen.getByRole('button', { name: /^Curtir/ })

  test('uncovering swear words moves the focus to the text', async () => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Jebiga', { swearing: true })]))
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'Tem palavrão. Tocar para ver' }))
    expect(screen.getByText('Jebiga')).toHaveFocus()
  })

  test('the focus goes back to the field after cancelling, confirming and sending', async () => {
    routes['GET /api/me'] = () => json(200, me({ feed_accepted: false }))
    routes['PUT /api/me/feed-terms'] = noContent
    let tries = 0
    routes['POST /api/feed'] = () => json(201, post(`n${++tries}`, 'Kak si?', { mine: true }))
    open()
    await userEvent.type(await draft(), 'Kak si?')
    await publish()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(await draft()).toHaveFocus()

    await publish()
    await userEvent.click(screen.getByRole('button', { name: 'Tenho 16 anos ou mais' }))
    await waitFor(async () => expect(await draft()).toHaveValue(''))
    expect(await draft()).toHaveFocus()

    await userEvent.type(await draft(), 'Bok')
    await publish()
    await waitFor(async () => expect(await draft()).toHaveValue(''))
    expect(await draft()).toHaveFocus()
  })

  test('the notice does not send a draft emptied or grown too long', async () => {
    routes['GET /api/me'] = () => json(200, me({ feed_accepted: false }))
    open()
    await userEvent.type(await draft(), 'Kak si?')
    await publish()
    const agree = screen.getByRole('button', { name: 'Tenho 16 anos ou mais' })
    await userEvent.clear(await draft())
    expect(agree).toBeDisabled()
    await userEvent.click(await draft())
    await userEvent.paste('a'.repeat(281))
    expect(agree).toBeDisabled()
  })

  test('a double tap on publish sends once', async () => {
    routes['POST /api/feed'] = () => new Promise<Response>(() => {})
    open()
    await userEvent.type(await draft(), 'Kak si?')
    await userEvent.dblClick(screen.getByRole('button', { name: 'Publicar' }))
    expect(callsTo('POST /api/feed')).toHaveLength(1)
  })

  test('the language of the field is only said when there is text', async () => {
    open()
    expect(await draft()).not.toHaveAttribute('lang')
    await userEvent.type(await draft(), 'Kak')
    expect(await draft()).toHaveAttribute('lang', 'hr')
  })

  test('opening another tab forgets the language chosen', async () => {
    routes['GET /api/feed?language=it'] = () => json(200, page([]))
    open()
    // Touching a tab closes the empty composer, so the choice is looked for while hidden too.
    const language = () => screen.getByRole('combobox', { name: 'Língua da publicação', hidden: true })
    await userEvent.click(await draft())
    await userEvent.selectOptions(language(), 'ja')
    const tabs = screen.getByRole('navigation', { name: 'Línguas' })
    await userEvent.click(within(tabs).getByRole('link', { name: 'Italiano' }))
    expect(language()).toHaveValue('it')
    await userEvent.click(within(tabs).getByRole('link', { name: 'Tudo' }))
    expect(language()).toHaveValue('hr')
  })

  const announced = () => {
    let fresh = false
    routes['GET /api/feed'] = () => json(200, page(fresh ? [post('p2', 'Nova'), post('p1', 'Ma daj!')] : [post('p1', 'Ma daj!')]))
    routes['GET /api/feed/new?since=after-p1'] = () => {
      fresh = true
      return json(200, { count: 1 })
    }
    routes['GET /api/feed/new?since=after-p2'] = () => json(200, { count: 0 })
    return screen
  }

  test('the banner is announced, and tapping it moves the focus to the first post', async () => {
    announced()
    open()
    const banner = await screen.findByRole('button', { name: '1 publicação nova' })
    expect(banner.closest('[role="status"]')).not.toBeNull()
    await userEvent.click(banner)
    await waitFor(() => expect(bodies()).toEqual(['Nova', 'Ma daj!']))
    await waitFor(() => expect(screen.getAllByRole('article')[0]).toHaveFocus())
  })

  test('when fetching the new posts fails, the pages already read stay', async () => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Ma daj!')], 'c1'))
    routes['GET /api/feed?cursor=c1'] = () => json(200, page([post('p0', 'Antiga')]))
    routes['GET /api/feed/new?since=after-p1'] = () => json(200, { count: 1 })
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'Ver mais' }))
    await waitFor(() => expect(bodies()).toHaveLength(2))
    routes['GET /api/feed'] = () => fail(500, 'internal')
    await userEvent.click(screen.getByRole('button', { name: '1 publicação nova' }))
    expect(await screen.findByText('Algo deu errado do nosso lado. Tente de novo em instantes.')).toBeInTheDocument()
    expect(bodies()).toEqual(['Ma daj!', 'Antiga'])
    expect(screen.getByRole('button', { name: '1 publicação nova' })).toBeInTheDocument()
  })

  test('a post sent while the new ones are being fetched is not lost, and they stay announced', async () => {
    announced()
    open()
    const banner = await screen.findByRole('button', { name: '1 publicação nova' })
    let answer!: (response: Response) => void
    routes['GET /api/feed'] = () => new Promise((resolve) => (answer = resolve))
    routes['POST /api/feed'] = () => json(201, post('p3', 'Minha', { mine: true }))
    await userEvent.click(banner)
    await userEvent.type(await draft(), 'Minha')
    await publish()
    await waitFor(() => expect(bodies()).toEqual(['Minha', 'Ma daj!']))
    await act(async () => answer(json(200, page([post('p2', 'Nova'), post('p1', 'Ma daj!')]))))
    expect(bodies()).toEqual(['Minha', 'Ma daj!'])
    expect(screen.getByRole('button', { name: '1 publicação nova' })).toBeInTheDocument()
  })

  test('without an @username, liking leads to the one form of the page', async () => {
    routes['GET /api/me'] = () => json(200, me({ username: null }))
    routes['PUT /api/posts/p1/like'] = () => fail(422, 'username_required')
    open()
    await screen.findByText('Ma daj!')
    await userEvent.click(like())
    await waitFor(() => expect(screen.getByLabelText('Nome de usuário')).toHaveFocus())
    expect(within(screen.getByRole('article')).getByRole('alert')).toHaveTextContent('Escolha um nome de usuário')
    expect(screen.getAllByLabelText('Nome de usuário')).toHaveLength(1)
  })
})

describe('the menu', () => {
  const stats = { streak: 0, studied_today: false, answers_today: 0, right_today: 0, total_answers: 0, total_right: 0, rounds_today: 0, best_run_today: 0, total_rounds: 0, total_round_questions: 0, total_round_right: 0, best_streak: 0 }

  beforeEach(() => {
    routes['GET /api/study/stats'] = () => json(200, stats)
    routes['GET /api/study/queue?deck=all'] = () => json(200, { target_language: 'hr', cards: [], next_due_at: null })
    routes['GET /api/decks?course=pt-hr'] = () => json(200, { decks: [] })
  })

  const places = async () => {
    const menu = await screen.findByRole('navigation', { name: 'Menu' })
    return within(menu).getAllByRole('link').map((link) => link.getAttribute('href'))
  }

  test('on a computer, the feed comes after practice and the quests stay', async () => {
    open()
    expect(await places()).toEqual(['/', '/treinar', '/feed', '/missoes', '/amigos', '/mais'])
    expect(within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
  })

  test('on a phone, the quests move to More, with what is left of them', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('max-width'), addEventListener: () => {}, removeEventListener: () => {} }))
    open('/mais')
    expect(await places()).toEqual(['/', '/treinar', '/feed', '/amigos', '/mais'])
    const quests = await screen.findByRole('link', { name: 'Missões: faltam 2' })
    expect(quests).toHaveAttribute('href', '/missoes')
    await userEvent.click(quests)
    expect(within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'Mais' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('the composer, closed until used', () => {
  const button = () => screen.queryByRole('button', { name: 'Publicar' })
  const closed = async () => {
    expect(await draft()).toHaveAttribute('rows', '1')
    expect(button()).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Assunto' })).not.toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: 'Tem palavrão' })).not.toBeInTheDocument()
    expect(screen.getByText('0/280')).not.toBeVisible()
    expect(screen.getByText('Regras')).not.toBeVisible()
  }
  const outside = () => userEvent.click(screen.getByRole('heading', { name: 'Feed' }))

  test('is one line until it gets the focus, and closes again if left empty', async () => {
    open()
    await screen.findByText('Ma daj!')
    await closed()
    await userEvent.click(await draft())
    expect(await draft()).toHaveAttribute('rows', '3')
    expect(button()).toBeInTheDocument()
    expect(screen.getByText('Regras')).toBeVisible()
    await outside()
    await closed()
  })

  test('stays open while its own controls are used, and while a draft remains', async () => {
    open()
    await userEvent.click(await draft())
    await userEvent.click(screen.getByRole('checkbox', { name: 'Tem palavrão' }))
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Assunto' }), 'culture')
    await userEvent.click(screen.getByText('Regras'))
    await userEvent.click(screen.getByText('Uma pessoa lê as denúncias.'))
    expect(button()).toBeInTheDocument()
    await userEvent.type(await draft(), 'Kak')
    await outside()
    expect(button()).toBeInTheDocument()
  })

  test('does not move before a tap below it has landed', async () => {
    open()
    await screen.findByText('Ma daj!')
    await userEvent.click(await draft())
    const heart = screen.getByRole('button', { name: /^Curtir/ })
    const openAt: boolean[] = []
    for (const type of ['pointerdown', 'mouseup', 'click']) heart.addEventListener(type, () => openAt.push(!!button()))
    routes['PUT /api/posts/p1/like'] = () => json(200, { likes: 1, liked: true })
    await userEvent.click(heart)
    expect(openAt).toEqual([true, true, true])
    expect(button()).not.toBeInTheDocument()
  })

  test('the keyboard reaches every control, and leaving closes it', async () => {
    open()
    await screen.findByText('Ma daj!')
    ;(await draft()).focus()
    await act(async () => {})
    for (const next of [
      screen.getByRole('button', { name: 'Emojis' }),
      screen.getByRole('combobox', { name: 'Língua da publicação' }),
      screen.getByRole('combobox', { name: 'Assunto' }),
      screen.getByRole('checkbox', { name: 'Tem palavrão' }),
      screen.getByText('Regras'),
    ]) {
      await userEvent.tab()
      expect(next).toHaveFocus()
      expect(next).toBeVisible()
    }
    await userEvent.tab()
    await closed()
  })

  test('the reply field opens and closes the same way', async () => {
    routes['GET /api/posts/p1'] = () => json(200, { post: post('p1', 'Ma daj!'), replies: [], next: null })
    open('/feed/p1')
    const reply = await screen.findByRole('textbox', { name: 'Sua resposta' })
    expect(reply).toHaveAttribute('rows', '1')
    expect(screen.queryByRole('button', { name: 'Responder' })).not.toBeInTheDocument()
    await userEvent.click(reply)
    expect(reply).toHaveAttribute('rows', '3')
    expect(screen.getByRole('button', { name: 'Responder' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('heading', { name: 'Publicação' }))
    expect(reply).toHaveAttribute('rows', '1')
  })

  test('who has no @username is not shown the form until the field is used', async () => {
    routes['GET /api/me'] = () => json(200, me({ username: null }))
    open()
    await screen.findByText('Ma daj!')
    expect(screen.getByLabelText('Nome de usuário')).not.toBeVisible()
    await userEvent.click(await draft())
    expect(screen.getByLabelText('Nome de usuário')).toBeVisible()
  })

  test('a like without a name opens it at the name', async () => {
    routes['GET /api/me'] = () => json(200, me({ username: null }))
    routes['PUT /api/posts/p1/like'] = () => fail(422, 'username_required')
    open()
    await screen.findByText('Ma daj!')
    await userEvent.click(screen.getByRole('button', { name: /^Curtir/ }))
    await waitFor(() => expect(screen.getByLabelText('Nome de usuário')).toHaveFocus())
    expect(screen.getByLabelText('Nome de usuário')).toBeVisible()
  })
})
