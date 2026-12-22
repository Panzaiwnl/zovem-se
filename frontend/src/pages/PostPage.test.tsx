import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test } from 'vitest'
import type { Post } from '../api/feed'
import { bodiesTo, callsTo, fail, json, noContent, open, post, routes, startServer } from '../test/feed'

const thread = (first: Post, replies: Post[] = [], next: string | null = null) => ({ post: first, replies, next })
const page = (posts: Post[]) => ({ posts, next: null, newest: posts.length ? 'n' : null })

const caio = { id: '3', username: 'caio_mg', display_name: 'Caio', avatar: '' as const, avatar_color: '' as const }
const ana = { ...caio, id: '1', username: 'ana_sp', display_name: 'Ana' }

beforeEach(() => {
  startServer()
  routes['GET /api/feed/new?since=n'] = () => json(200, { count: 0 })
})

const bodies = () => screen.queryAllByRole('article').map((article) => article.querySelector('p[lang]')?.textContent)
const article = (text: string) => screen.getByText(text).closest('article')!
const openMenu = (text: string) => userEvent.click(within(article(text)).getByRole('button', { name: 'Mais opções' }))
const options = (text: string) =>
  within(within(article(text)).getByRole('group', { name: 'Mais opções' }))
    .getAllByRole('button')
    .map((button) => button.textContent)
const choose = async (text: string, option: string) => {
  await openMenu(text)
  await userEvent.click(within(article(text)).getByRole('button', { name: option }))
}
const gone = 'Esta publicação não está mais disponível.'

describe('a post on its own page', () => {
  test('shows it with its replies, and a new reply goes to the end', async () => {
    routes['GET /api/posts/p1'] = () => json(200, thread(post('p1', 'Ma daj!', { replies: 1 }), [post('r1', 'Stvarno?')]))
    routes['POST /api/posts/p1/replies'] = () => json(201, post('r2', 'Da!', { mine: true }))
    open('/feed/p1')
    await screen.findByText('Stvarno?')
    expect(bodies()).toEqual(['Ma daj!', 'Stvarno?'])
    expect(article('Ma daj!')).toHaveTextContent('1 resposta')

    await userEvent.type(screen.getByRole('textbox', { name: 'Sua resposta' }), 'Da!')
    await userEvent.click(screen.getByRole('button', { name: 'Responder' }))
    await waitFor(() => expect(bodies()).toEqual(['Ma daj!', 'Stvarno?', 'Da!']))
    expect(article('Ma daj!')).toHaveTextContent('2 respostas')
    expect(screen.getByRole('textbox', { name: 'Sua resposta' })).toHaveValue('')
    expect(bodiesTo('POST /api/posts/p1/replies')).toEqual([{ client_id: expect.any(String), body: 'Da!', swearing: false }])
    expect(within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
  })

  test('older replies come first and the rest page by page', async () => {
    routes['GET /api/posts/p1'] = () => json(200, thread(post('p1', 'Ma daj!'), [post('r1', 'Uma', { created_at: '2026-01-01T10:00:00Z' })], 'c1'))
    routes['GET /api/posts/p1?cursor=c1'] = () => json(200, thread(post('p1', 'Ma daj!'), [post('r2', 'Duas', { created_at: '2026-01-02T10:00:00Z' })]))
    routes['POST /api/posts/p1/replies'] = () => json(201, post('r9', 'Nova', { mine: true, created_at: '2026-02-01T10:00:00Z' }))
    open('/feed/p1')
    await screen.findByText('Uma')
    await userEvent.type(screen.getByRole('textbox', { name: 'Sua resposta' }), 'Nova')
    await userEvent.click(screen.getByRole('button', { name: 'Responder' }))
    await screen.findByText('Nova', { selector: 'p[lang]' })
    await userEvent.click(screen.getByRole('button', { name: 'Ver mais' }))
    await waitFor(() => expect(bodies()).toEqual(['Ma daj!', 'Uma', 'Duas', 'Nova']))
    expect(screen.queryByRole('button', { name: 'Ver mais' })).not.toBeInTheDocument()
  })

  test('one that is not there says so and leads back', async () => {
    routes['GET /api/posts/p9'] = () => fail(404, 'not_found')
    routes['GET /api/feed'] = () => json(200, page([]))
    open('/feed/p9')
    expect(await screen.findByText(gone)).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Voltar ao feed' }))
    expect(await screen.findByRole('textbox', { name: 'Sua publicação' })).toBeInTheDocument()
  })

  test('replying to a post that went away says so', async () => {
    routes['GET /api/posts/p1'] = () => json(200, thread(post('p1', 'Ma daj!')))
    routes['POST /api/posts/p1/replies'] = () => fail(404, 'not_found')
    open('/feed/p1')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Sua resposta' }), 'Da!')
    await userEvent.click(screen.getByRole('button', { name: 'Responder' }))
    expect(await screen.findByText(gone)).toBeInTheDocument()
  })

  test('the author sees that it is under review, with nothing to answer', async () => {
    routes['GET /api/posts/p1'] = () => json(200, thread(post('p1', 'Ma daj!', { mine: true, hidden: true })))
    open('/feed/p1')
    await screen.findByText('Ma daj!')
    expect(article('Ma daj!')).toHaveTextContent('Em análise: só você vê')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})

describe('the menu of a post', () => {
  beforeEach(() => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Ma daj!'), post('p2', 'Meu', { mine: true, author: ana }), post('p3', 'Outra', { author: caio })]))
  })

  test('own posts only have Delete, the others have Report and Block', async () => {
    open('/feed')
    await screen.findByText('Meu')
    await openMenu('Meu')
    expect(options('Meu')).toEqual(['Apagar'])
    await openMenu('Ma daj!')
    expect(options('Ma daj!')).toEqual(['Denunciar', 'Bloquear'])
    // Touching outside closed the other one.
    expect(within(article('Meu')).queryByRole('group', { name: 'Mais opções' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('group', { name: 'Mais opções' })).not.toBeInTheDocument()
    expect(within(article('Ma daj!')).getByRole('button', { name: 'Mais opções' })).toHaveFocus()
  })

  test('deleting asks first', async () => {
    routes['DELETE /api/posts/p2'] = noContent
    open('/feed')
    await screen.findByText('Meu')
    await choose('Meu', 'Apagar')
    expect(screen.getByRole('group', { name: 'Apagar de vez? Se houver respostas, elas vão junto.' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(callsTo('DELETE /api/posts/p2')).toHaveLength(0)
    expect(within(article('Meu')).getByRole('button', { name: 'Mais opções' })).toHaveFocus()

    await choose('Meu', 'Apagar')
    routes['GET /api/feed'] = () => new Promise<Response>(() => {})
    await userEvent.click(within(article('Meu')).getByRole('button', { name: 'Apagar' }))
    await waitFor(() => expect(bodies()).toEqual(['Ma daj!', 'Outra']))
    expect(callsTo('DELETE /api/posts/p2')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Feed' })).toHaveFocus()
  })

  test('deleting the post of the page goes back to the feed', async () => {
    routes['GET /api/posts/p2'] = () => json(200, thread(post('p2', 'Meu', { mine: true, author: ana })))
    routes['DELETE /api/posts/p2'] = noContent
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Ma daj!')]))
    open('/feed/p2')
    await screen.findByText('Meu')
    await choose('Meu', 'Apagar')
    await userEvent.click(within(article('Meu')).getByRole('button', { name: 'Apagar' }))
    expect(await screen.findByRole('textbox', { name: 'Sua publicação' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Feed' })).toHaveFocus()
    expect(callsTo('GET /api/posts/p2')).toHaveLength(1)
  })

  test('deleting a reply takes it out of the page', async () => {
    let deleted = false
    routes['GET /api/posts/p1'] = () =>
      json(200, thread(post('p1', 'Ma daj!', { replies: deleted ? 0 : 1 }), deleted ? [] : [post('r1', 'Minha', { mine: true })]))
    routes['DELETE /api/posts/r1'] = () => {
      deleted = true
      return noContent()
    }
    open('/feed/p1')
    await screen.findByText('Minha')
    await choose('Minha', 'Apagar')
    await userEvent.click(within(article('Minha')).getByRole('button', { name: 'Apagar' }))
    await waitFor(() => expect(bodies()).toEqual(['Ma daj!']))
    await waitFor(() => expect(article('Ma daj!')).not.toHaveTextContent('1 resposta'))
  })

  test('reporting asks why, thanks and hides the post at once', async () => {
    routes['POST /api/posts/p1/report'] = noContent
    open('/feed')
    await screen.findByText('Ma daj!')
    await choose('Ma daj!', 'Denunciar')
    const question = screen.getByRole('group', { name: 'Por que você quer denunciar?' })
    expect(within(question).getAllByRole('radio').map((radio) => radio.parentElement?.textContent)).toEqual([
      'Spam',
      'Ofensa ou ameaça',
      'Conteúdo sexual',
      'Outro motivo',
    ])
    expect(within(question).getByRole('button', { name: 'Denunciar' })).toBeDisabled()
    await userEvent.click(within(question).getByRole('radio', { name: 'Ofensa ou ameaça' }))
    await userEvent.click(within(question).getByRole('button', { name: 'Denunciar' }))

    const thanks = await screen.findByText('Obrigado pela denúncia. Uma pessoa vai analisar, e você não vê mais esta publicação.')
    expect(thanks).toHaveFocus()
    expect(screen.queryByText('Ma daj!')).not.toBeInTheDocument()
    expect(bodiesTo('POST /api/posts/p1/report')).toEqual([{ reason: 'abuse' }])
  })

  test('a report needs no @username', async () => {
    routes['GET /api/me'] = () => json(200, { id: '1', email: 'ana@exemplo.com', settings: { course_code: 'pt-hr', username: null } })
    routes['POST /api/posts/p1/report'] = noContent
    open('/feed')
    await screen.findByText('Ma daj!')
    await choose('Ma daj!', 'Denunciar')
    await userEvent.click(screen.getByRole('radio', { name: 'Spam' }))
    await userEvent.click(within(article('Ma daj!')).getByRole('button', { name: 'Denunciar' }))
    expect(await screen.findByText(/^Obrigado pela denúncia/)).toBeInTheDocument()
  })

  test('blocking asks first and takes everything of that person away', async () => {
    routes['POST /api/friends/2/block'] = noContent
    routes['GET /api/feed?language=hr'] = () => json(200, page([post('p1', 'Ma daj!'), post('p4', 'Mais uma')]))
    routes['GET /api/feed/new?language=hr&since=n'] = () => json(200, { count: 0 })
    open('/feed?lingua=hr')
    await screen.findByText('Mais uma')
    await userEvent.click(within(screen.getByRole('navigation', { name: 'Línguas' })).getByRole('link', { name: 'Tudo' }))
    await screen.findByText('Outra')

    await choose('Ma daj!', 'Bloquear')
    const question = screen.getByRole('group', { name: /^Bloquear Bia\?/ })
    expect(callsTo('POST /api/friends/2/block')).toHaveLength(0)
    const friendsAsked = callsTo('GET /api/friends').length
    // The refresh never answers: what goes away, goes before it.
    let refreshed = 0
    routes['GET /api/feed'] = () => {
      refreshed++
      return new Promise<Response>(() => {})
    }
    routes['GET /api/feed?language=hr'] = () => new Promise<Response>(() => {})
    await userEvent.click(within(question).getByRole('button', { name: 'Bloquear' }))

    await waitFor(() => expect(bodies()).toEqual(['Meu', 'Outra']))
    expect(refreshed).toBe(1)
    await waitFor(() => expect(callsTo('GET /api/friends').length).toBeGreaterThan(friendsAsked))
    // The other tab, not on screen, lost them too.
    await userEvent.click(within(screen.getByRole('navigation', { name: 'Línguas' })).getByRole('link', { name: 'Croata' }))
    expect(screen.queryByText('Mais uma')).not.toBeInTheDocument()
  })

  test.each([
    ['liking', 'PUT /api/posts/p1/like'],
    ['deleting', 'DELETE /api/posts/p2'],
    ['reporting', 'POST /api/posts/p1/report'],
  ])('%s a post that is gone says so', async (action, request) => {
    routes[request] = () => fail(404, 'not_found')
    open('/feed')
    await screen.findByText('Ma daj!')
    if (action === 'liking') await userEvent.click(within(article('Ma daj!')).getByRole('button', { name: /^Curtir/ }))
    if (action === 'deleting') {
      await choose('Meu', 'Apagar')
      await userEvent.click(within(article('Meu')).getByRole('button', { name: 'Apagar' }))
    }
    if (action === 'reporting') {
      await choose('Ma daj!', 'Denunciar')
      await userEvent.click(screen.getByRole('radio', { name: 'Spam' }))
      await userEvent.click(within(article('Ma daj!')).getByRole('button', { name: 'Denunciar' }))
    }
    expect(await screen.findByText(gone)).toBeInTheDocument()
    expect(screen.queryByText('server: not_found')).not.toBeInTheDocument()
    // A post deleted or reported that was not there leaves the screen, and the message stays.
    if (action === 'deleting') expect(screen.queryByText('Meu')).not.toBeInTheDocument()
    if (action === 'reporting') expect(screen.queryByText('Ma daj!')).not.toBeInTheDocument()
  })
})

describe('while a choice is on its way', () => {
  beforeEach(() => {
    routes['GET /api/feed'] = () => json(200, page([post('p1', 'Ma daj!'), post('p2', 'Meu', { mine: true, author: ana })]))
  })

  test('it cannot be cancelled nor another one made', async () => {
    routes['DELETE /api/posts/p2'] = () => new Promise<Response>(() => {})
    open('/feed')
    await screen.findByText('Meu')
    await choose('Meu', 'Apagar')
    await userEvent.click(within(article('Meu')).getByRole('button', { name: 'Apagar' }))
    expect(within(article('Meu')).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    await openMenu('Meu')
    expect(within(within(article('Meu')).getByRole('group', { name: 'Mais opções' })).getByRole('button')).toBeDisabled()
  })

  test('choosing another action moves the focus to the new question', async () => {
    open('/feed')
    await screen.findByText('Ma daj!')
    await choose('Ma daj!', 'Denunciar')
    await choose('Ma daj!', 'Bloquear')
    expect(within(article('Ma daj!')).getByRole('button', { name: 'Cancelar' })).toHaveFocus()
  })

  test('a page on its way does not bring back a post just reported', async () => {
    let answer!: (response: Response) => void
    routes['GET /api/feed'] = () => json(200, { posts: [post('p1', 'Ma daj!')], next: 'c1', newest: 'n' })
    routes['GET /api/feed?cursor=c1'] = () => new Promise((resolve) => (answer = resolve))
    routes['POST /api/posts/p1/report'] = noContent
    open('/feed')
    await userEvent.click(await screen.findByRole('button', { name: 'Ver mais' }))
    await choose('Ma daj!', 'Denunciar')
    await userEvent.click(screen.getByRole('radio', { name: 'Spam' }))
    await userEvent.click(within(article('Ma daj!')).getByRole('button', { name: 'Denunciar' }))
    await screen.findByText(/^Obrigado pela denúncia/)
    await act(async () => {
      answer(json(200, page([post('p0', 'Antiga')])))
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(screen.getByText(/^Obrigado pela denúncia/)).toBeInTheDocument()
    expect(screen.queryByText('Ma daj!')).not.toBeInTheDocument()
  })
})
