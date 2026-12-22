import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import type { PublicProfile } from '../api/profiles'
import { bodiesTo, callsTo, fail, json, me, open, post, routes, settings, startServer } from '../test/feed'

/** The account as the server knows it. The email still has to be confirmed. */
let account: object

beforeEach(() => {
  startServer()
  account = me({ confirm_email: 'needed' })
  routes['GET /api/me'] = () => json(200, account)
  routes['POST /api/me/email/code'] = () => json(200, (account = me({ confirm_email: 'sent' })))
  routes['POST /api/me/email/confirm'] = (init) =>
    JSON.parse(String(init?.body)).code === '482913' ? json(200, (account = me())) : fail(422, 'invalid_code')
  routes['GET /api/feed'] = () => json(200, { posts: [], next: null, newest: null })
})

const question = { name: 'Confirme seu e-mail' }

/** Asks for the code and types it. */
async function confirm(code = '482913') {
  await userEvent.click(await screen.findByRole('button', { name: 'Enviar código' }))
  const field = await screen.findByLabelText('Código')
  await waitFor(() => expect(field).toHaveFocus())
  expect(field).toHaveValue('')
  await userEvent.type(field, code)
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
}

test('the first post waits for the code, and what was written stays', async () => {
  routes['POST /api/feed'] = () => json(201, post('p1', 'Bok!', { mine: true }))
  open('/feed')
  const text = await screen.findByLabelText('Sua publicação')
  await userEvent.type(text, 'Bok!')
  expect(screen.getByRole('group', question)).toHaveTextContent('ana@exemplo.com')
  expect(screen.getByRole('button', { name: 'Publicar' })).toBeDisabled()

  await confirm('482 913')
  await waitFor(() => expect(text).toHaveFocus())
  expect(bodiesTo('POST /api/me/email/confirm')).toEqual([{ code: '482913' }])
  expect(text).toHaveValue('Bok!')
  expect(screen.queryByRole('group', question)).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
  expect(bodiesTo('POST /api/feed')).toMatchObject([{ body: 'Bok!' }])
})

test('the name to publish with comes before the email', async () => {
  account = { ...me({ confirm_email: 'needed' }), settings: { ...settings, username: null } }
  open('/feed')
  await userEvent.click(await screen.findByLabelText('Sua publicação'))
  expect(screen.getByText('Escolha um nome de usuário para publicar, responder e curtir.')).toBeInTheDocument()
  expect(screen.queryByRole('group', question)).not.toBeInTheDocument()
})

test('a wrong code can be fixed, and a spent one gives way to another', async () => {
  open('/configuracoes')
  await confirm('000000')
  expect(await screen.findByText(/^Esse código não está certo/)).toBeInTheDocument()
  expect(screen.getByLabelText('Código')).toHaveValue('000000')

  account = me({ confirm_email: 'needed' })
  await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
  await waitFor(() => expect(screen.queryByLabelText('Código')).not.toBeInTheDocument())
  expect(screen.getByText(/^Esse código não está certo/)).toBeInTheDocument()
  await confirm()
  expect(await screen.findByText('E-mail confirmado.')).toBeInTheDocument()
  expect(screen.queryByRole('group', question)).not.toBeInTheDocument()
})

test('after a wrong code, the right one is typed over it', async () => {
  open('/configuracoes')
  await confirm('000000')
  expect(await screen.findByText(/^Esse código não está certo/)).toBeInTheDocument()
  await waitFor(() => expect(screen.getByLabelText('Código')).toHaveFocus())
  await userEvent.keyboard('482913')
  expect(screen.getByLabelText('Código')).toHaveValue('482913')
  expect(screen.queryByText(/^Esse código não está certo/)).not.toBeInTheDocument()
})

test('a code asked for before can be typed right away, or sent again', async () => {
  account = me({ confirm_email: 'sent' })
  open('/configuracoes')
  expect(await screen.findByLabelText('Código')).not.toHaveFocus()
  await userEvent.click(screen.getByRole('button', { name: 'Enviar de novo' }))
  expect(await screen.findByText('Enviado de novo.')).toBeInTheDocument()

  routes['POST /api/me/email/code'] = () => fail(429, 'too_many_emails')
  await userEvent.click(screen.getByRole('button', { name: 'Enviar de novo' }))
  expect(await screen.findByText('Muitos pedidos. Tente de novo mais tarde.')).toBeInTheDocument()
  expect(screen.queryByText('Enviado de novo.')).not.toBeInTheDocument()
})

test('corrects a mistyped email before the code goes out', async () => {
  let answer = () => fail(403, 'wrong_password')
  routes['PUT /api/me/email'] = () => answer()
  open('/configuracoes')
  await userEvent.click(await screen.findByRole('button', { name: 'Corrigir e-mail' }))
  const field = screen.getByLabelText('E-mail certo')
  expect(field).toHaveValue('ana@exemplo.com')
  await userEvent.clear(field)
  await userEvent.type(field, 'ana.certa@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha atual'), 'Senha-segura1')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar e-mail' }))
  expect(await screen.findByText('A senha atual não está certa.')).toBeInTheDocument()

  answer = () => json(200, (account = { ...me({ confirm_email: 'needed' }), email: 'ana.certa@exemplo.com' }))
  await userEvent.click(screen.getByRole('button', { name: 'Salvar e-mail' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Enviar código' })).toHaveFocus())
  expect(screen.getByRole('group', question)).toHaveTextContent('ana.certa@exemplo.com')
  expect(bodiesTo('PUT /api/me/email')[1]).toEqual({ email: 'ana.certa@exemplo.com', password: 'Senha-segura1' })
  expect(callsTo('POST /api/me/email/code')).toHaveLength(0)
})

/** Opens the public profile of somebody who is not a friend. */
function openBia() {
  const bia: PublicProfile = {
    id: '2', username: 'bia_rj', display_name: 'Bia', avatar: '', avatar_color: '', avatar_photo: null, course_code: 'pt-hr',
    since: '2026-03', relation: 'none', streak: 0, best_streak: 0, xp: 0, total_answers: 0, known_cards: 0,
    country: '', bio: '', languages: [], interests: [],
  }
  routes['GET /api/profiles/bia_rj'] = () => json(200, bia)
  routes['GET /api/feed?author=2'] = () => json(200, { posts: [], next: null, newest: null })
  routes['POST /api/friends/requests'] = () => json(201, { status: 'pending' })
  return open('/pessoa/bia_rj')
}

test('confirmed on another device, the profile goes back to what it was', async () => {
  const client = openBia()
  await userEvent.click(await screen.findByRole('button', { name: 'Adicionar amigo' }))
  expect(screen.getByRole('group', question)).toBeInTheDocument()
  account = me()
  await client.invalidateQueries({ queryKey: ['me'] })
  await userEvent.click(await screen.findByRole('button', { name: 'Adicionar amigo' }))
  expect(callsTo('POST /api/friends/requests')).toHaveLength(1)
})

test('a request to be friends goes out by itself after the code', async () => {
  openBia()
  await userEvent.click(await screen.findByRole('button', { name: 'Adicionar amigo' }))
  expect(callsTo('POST /api/friends/requests')).toHaveLength(0)
  await confirm()
  await waitFor(() => expect(bodiesTo('POST /api/friends/requests')).toEqual([{ username: 'bia_rj' }]))
})

test('adding a friend by name waits for the code', async () => {
  open('/amigos')
  expect(await screen.findByRole('group', question)).toBeInTheDocument()
  expect(screen.queryByLabelText('Nome de usuário')).not.toBeInTheDocument()
  await confirm()
  await waitFor(() => expect(screen.getByLabelText('Nome de usuário')).toHaveFocus())
})

test('writing to a friend waits for the code', async () => {
  const bia = {
    id: '2', username: 'bia_rj', display_name: 'Bia', avatar: '', avatar_color: '', avatar_photo: null, course_code: 'pt-hr',
    since: '2026-12-01T10:00:00Z',
  }
  routes['GET /api/friends'] = () => json(200, { friends: [bia], incoming: [], outgoing: [], blocked: [] })
  routes['GET /api/messages/2'] = () => json(200, { messages: [], more: false })
  open('/amigos/2')
  expect(await screen.findByRole('group', question)).toBeInTheDocument()
  expect(screen.queryByLabelText('Escreva uma mensagem…')).not.toBeInTheDocument()
  await confirm()
  await waitFor(() => expect(screen.getByLabelText('Escreva uma mensagem…')).toHaveFocus())
})

test('whoever signs up is offered to confirm, and can leave it for later', async () => {
  routes['GET /api/me'] = () => fail(401, 'unauthenticated')
  routes['POST /api/auth/signup'] = () => json(201, account)
  localStorage.setItem('zovemse.course', 'pt-hr')
  open('/cadastrar')
  await userEvent.type(await screen.findByLabelText('Nome de usuário'), 'ana_sp')
  await userEvent.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'Senha-segura1')
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
  expect(await screen.findByRole('group', question)).toHaveTextContent('ana@exemplo.com')
  await userEvent.click(screen.getByRole('button', { name: 'Agora não' }))
  expect(screen.queryByRole('group', question)).not.toBeInTheDocument()

  // Nor does it ask who already had an account.
  cleanup()
  routes['GET /api/me'] = () => json(200, account)
  open('/')
  expect(await screen.findByRole('heading', { name: 'Seu caminho' })).toBeInTheDocument()
  expect(screen.queryByRole('group', question)).not.toBeInTheDocument()
})

test('says nothing to who has nothing to confirm', async () => {
  account = me()
  open('/configuracoes')
  expect(await screen.findByRole('heading', { name: 'Segurança' })).toBeInTheDocument()
  expect(screen.queryByText('Confirme seu e-mail')).not.toBeInTheDocument()
})
