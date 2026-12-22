import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test } from 'vitest'
import type { ProfileCase } from '../api/moderation'
import { bodiesTo, callsTo, fail, json, me, noContent, open, post, routes, startServer } from '../test/feed'

const reported = (id: string, body: string, changes: object = {}) => ({
  post: post(id, body),
  status: 'visible',
  suspended: false,
  reasons: { spam: 0, abuse: 2, sexual: 0, other: 1 },
  reports: 3,
  ...changes,
})

let cases: ReturnType<typeof reported>[]
let profiles: ProfileCase[]

beforeEach(() => {
  startServer()
  cases = [reported('p1', 'Ma daj!', { status: 'hidden', suspended: true }), reported('p2', 'Kupi!', { reasons: { spam: 1, abuse: 0, sexual: 0, other: 0 }, reports: 1 })]
  routes['GET /api/me'] = () => json(200, me({ moderator: true }))
  profiles = []
  routes['GET /api/moderation'] = () => json(200, { cases, profiles })
  for (const id of ['p1', 'p2']) {
    routes[`POST /api/moderation/${id}`] = () => {
      cases = cases.filter((one) => one.post.id !== id)
      return noContent()
    }
  }
})

const article = (text: string) => screen.getByText(text).closest('article')!
const press = (text: string, button: string) => userEvent.click(within(article(text)).getByRole('button', { name: button }))

describe('the moderation page', () => {
  test('sends a common account home without asking for the cases', async () => {
    routes['GET /api/me'] = () => json(200, me())
    open('/moderacao')
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Moderação' })).not.toBeInTheDocument())
    expect(await screen.findByRole('navigation', { name: 'Menu' })).toBeInTheDocument()
    await waitFor(() => expect(within(screen.getByRole('navigation', { name: 'Menu' })).getByRole('link', { name: 'Aprender' })).toHaveAttribute('aria-current', 'page'))
    expect(callsTo('GET /api/moderation')).toHaveLength(0)
  })

  test('lists the cases with what a decision needs', async () => {
    open('/moderacao')
    await screen.findByText('Ma daj!')
    const first = article('Ma daj!')
    for (const text of ['Bia', '@bia_rj', 'Croata', 'Gíria', 'Ofensa ou ameaça: 2', 'Outro motivo: 1', 'Já escondida', 'Autor suspenso']) {
      expect(first).toHaveTextContent(text)
    }
    expect(first).not.toHaveTextContent('Spam')
    expect(first.querySelector('time')).toBeInTheDocument()
    expect(article('Kupi!')).toHaveTextContent('Spam: 1')
    expect(article('Kupi!')).not.toHaveTextContent('Já escondida')
    expect(article('Kupi!')).not.toHaveTextContent('Autor suspenso')
  })

  test.each([
    ['Manter', 'Manter no ar', { action: 'keep' }],
    ['Tirar do ar', 'Tirar do ar', { action: 'remove' }],
  ])('%s asks first', async (button, confirm, sent) => {
    open('/moderacao')
    await screen.findByText('Ma daj!')
    await press('Ma daj!', button)
    await press('Ma daj!', 'Cancelar')
    expect(callsTo('POST /api/moderation/p1')).toHaveLength(0)
    expect(within(article('Ma daj!')).getByRole('button', { name: button })).toHaveFocus()

    await press('Ma daj!', button)
    await userEvent.click(within(within(article('Ma daj!')).getByRole('group')).getByRole('button', { name: confirm }))
    await waitFor(() => expect(screen.queryByText('Ma daj!')).not.toBeInTheDocument())
    expect(bodiesTo('POST /api/moderation/p1')).toEqual([sent])
    expect(screen.getByText('Kupi!')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Moderação' })).toHaveFocus()
  })

  test.each([
    ['7 dias', 'week'],
    ['De vez', 'forever'],
  ])('suspending for %s also removes the post', async (length, suspend) => {
    open('/moderacao')
    await screen.findByText('Ma daj!')
    await press('Ma daj!', 'Suspender')
    const question = within(article('Ma daj!')).getByRole('group', { name: /^Suspender @bia_rj/ })
    const confirm = within(question).getByRole('button', { name: 'Tirar do ar e suspender' })
    expect(confirm).toBeDisabled()
    await userEvent.click(within(question).getByRole('radio', { name: length }))
    await userEvent.click(confirm)
    await waitFor(() => expect(bodiesTo('POST /api/moderation/p1')).toEqual([{ action: 'remove', suspend }]))
  })

  test('says when nothing is left, or when a decision fails', async () => {
    cases = [cases[0]]
    routes['POST /api/moderation/p1'] = () => fail(500, 'internal')
    open('/moderacao')
    await screen.findByText('Ma daj!')
    await press('Ma daj!', 'Manter')
    await press('Ma daj!', 'Manter no ar')
    expect(await screen.findByText('Algo deu errado do nosso lado. Tente de novo em instantes.')).toBeInTheDocument()
    routes['POST /api/moderation/p1'] = () => {
      cases = []
      return noContent()
    }
    await press('Ma daj!', 'Manter no ar')
    expect(await screen.findByText('Nenhuma denúncia para analisar.')).toBeInTheDocument()
  })
})

describe('a decision', () => {
  test('cannot be cancelled once sent', async () => {
    routes['POST /api/moderation/p1'] = () => new Promise<Response>(() => {})
    open('/moderacao')
    await screen.findByText('Ma daj!')
    await press('Ma daj!', 'Tirar do ar')
    await userEvent.click(within(within(article('Ma daj!')).getByRole('group')).getByRole('button', { name: 'Tirar do ar' }))
    expect(within(article('Ma daj!')).getByRole('button', { name: 'Cancelar' })).toBeDisabled()
  })

  test('on a case that is gone says so on the page, and lists the cases again', async () => {
    routes['POST /api/moderation/p1'] = () => {
      cases = cases.filter((one) => one.post.id !== 'p1')
      return fail(404, 'not_found')
    }
    open('/moderacao')
    await screen.findByText('Ma daj!')
    await press('Ma daj!', 'Manter')
    await press('Ma daj!', 'Manter no ar')
    await waitFor(() => expect(screen.queryByText('Ma daj!')).not.toBeInTheDocument())
    expect(screen.getByText('Esta publicação não está mais disponível.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Moderação' })).toHaveFocus()
  })
})

describe('the account menu', () => {
  beforeEach(() => {
    routes['GET /api/feed'] = () => json(200, { posts: [], next: null, newest: null })
  })
  const openMenu = async () => userEvent.click(await screen.findByRole('button', { name: 'Perfil' }))

  test('shows the moderator the number of cases', async () => {
    open('/feed')
    await openMenu()
    const link = await screen.findByRole('link', { name: 'Moderação: 2 casos' })
    await userEvent.click(link)
    expect(await screen.findByText('Kupi!')).toBeInTheDocument()
  })

  test('shows nothing of it to a common account', async () => {
    routes['GET /api/me'] = () => json(200, me())
    open('/feed')
    await openMenu()
    expect(screen.queryByRole('link', { name: /Moderação/ })).not.toBeInTheDocument()
    expect(callsTo('GET /api/moderation')).toHaveLength(0)
  })
})

test('a reported bio is erased, and its author suspended', async () => {
  cases = []
  profiles = [
    { id: '2', username: 'bia_rj', display_name: 'Bia', bio: 'Compre aqui', suspended: false, reasons: { spam: 2, abuse: 0, sexual: 0, other: 0 }, reports: 2 },
  ]
  routes['POST /api/moderation/profiles/2'] = () => {
    profiles = []
    return noContent()
  }
  open('/moderacao')
  const card = (await screen.findByText('Compre aqui')).closest('article')!
  expect(card).toHaveTextContent('@bia_rj')
  expect(card).toHaveTextContent('Spam: 2')
  await userEvent.click(within(card).getByRole('button', { name: 'Suspender' }))
  await userEvent.click(within(card).getByRole('radio', { name: '7 dias' }))
  await userEvent.click(within(card).getByRole('button', { name: 'Apagar bio e suspender' }))
  expect(await screen.findByText('Nenhuma denúncia para analisar.')).toBeInTheDocument()
  expect(bodiesTo('POST /api/moderation/profiles/2')).toEqual([{ action: 'remove', suspend: 'week' }])
  expect(screen.getByRole('heading', { name: 'Moderação' })).toHaveFocus()
})
