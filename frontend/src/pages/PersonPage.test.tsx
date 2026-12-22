import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import type { PublicProfile } from '../api/profiles'
import { bodiesTo, callsTo, fail, json, me, noContent, open, post, routes, startServer } from '../test/feed'

const bia: PublicProfile = {
  id: '2',
  username: 'bia_rj',
  display_name: 'Bia',
  avatar: 'kat',
  avatar_color: 'blue',
  avatar_photo: null,
  course_code: 'pt-hr',
  since: '2026-03',
  relation: 'none',
  streak: 12,
  best_streak: 12,
  xp: 700,
  total_answers: 150,
  known_cards: 3,
  country: '',
  bio: '',
  languages: [],
  interests: [],
}

let person: PublicProfile

beforeEach(() => {
  startServer()
  person = bia
  routes['GET /api/profiles/bia_rj'] = () => json(200, person)
  routes['GET /api/feed?author=2'] = () => json(200, { posts: [post('p1', 'Ma daj!')], next: null, newest: null })
  routes['GET /api/feed'] = () => json(200, { posts: [post('p1', 'Ma daj!')], next: null, newest: null })
})

const card = () => screen.findByRole('region', { name: '@bia_rj' })

test('a name in the feed opens the profile of the person', async () => {
  open('/feed')
  await userEvent.click(await screen.findByRole('link', { name: 'Bia @bia_rj' }))
  const about = await card()
  expect(screen.getByRole('heading', { level: 1, name: 'Bia' })).toBeInTheDocument()
  expect(about).toHaveTextContent('Aprende croata')
  expect(about).toHaveTextContent('No app desde março de 2026')
  expect(about).toHaveTextContent('12 dias seguidos')
  expect(about).toHaveTextContent('Nível 4')
  expect(within(about).getByText('Uma semana')).toBeInTheDocument()
  expect(within(about).getByText('Cem respostas')).toBeInTheDocument()
  expect(within(about).queryByText('Um mês')).not.toBeInTheDocument()
  expect(within(about).queryByText('Meta cumprida')).not.toBeInTheDocument()
  expect(await screen.findByText('Ma daj!')).toBeInTheDocument()
})

test('asks to be friends and takes it back', async () => {
  routes['POST /api/friends/requests'] = () => {
    person = { ...bia, relation: 'sent' }
    return json(201, { status: 'pending' })
  }
  routes['DELETE /api/friends/2'] = () => {
    person = bia
    return noContent()
  }
  open('/pessoa/bia_rj')
  await userEvent.click(await screen.findByRole('button', { name: 'Adicionar amigo' }))
  expect(bodiesTo('POST /api/friends/requests')).toEqual([{ username: 'bia_rj' }])
  await userEvent.click(await screen.findByRole('button', { name: 'Cancelar pedido' }))
  expect(await screen.findByRole('button', { name: 'Adicionar amigo' })).toBeInTheDocument()
})

test('answers a request, and then can talk', async () => {
  person = { ...bia, relation: 'received' }
  routes['POST /api/friends/2/accept'] = () => {
    person = { ...bia, relation: 'friends' }
    return noContent()
  }
  open('/pessoa/bia_rj')
  await userEvent.click(await screen.findByRole('button', { name: 'Aceitar pedido' }))
  expect(await screen.findByRole('link', { name: 'Mensagem' })).toHaveAttribute('href', '/amigos/2')
})

test('blocking asks first, and then the person is gone', async () => {
  routes['POST /api/friends/2/block'] = () => {
    routes['GET /api/profiles/bia_rj'] = () => fail(404, 'not_found')
    return noContent()
  }
  open('/pessoa/bia_rj')
  await userEvent.click(await screen.findByRole('button', { name: 'Bloquear' }))
  expect(callsTo('POST /api/friends/2/block')).toHaveLength(0)
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Bloquear' })).toHaveFocus())
  await userEvent.click(screen.getByRole('button', { name: 'Bloquear' }))
  await userEvent.click(screen.getByRole('button', { name: 'Bloquear' }))
  expect(await screen.findByText(/Não encontramos este perfil/)).toBeInTheDocument()
  expect(screen.queryByText('Ma daj!')).not.toBeInTheDocument()
  await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Perfil' })).toHaveFocus())
})

test('a request that failed is explained', async () => {
  routes['POST /api/friends/requests'] = () => fail(429, 'rate_limited')
  open('/pessoa/bia_rj')
  await userEvent.click(await screen.findByRole('button', { name: 'Adicionar amigo' }))
  await waitFor(() => expect(within(screen.getByRole('main')).getAllByRole('alert').some((alert) => alert.textContent)).toBe(true))
})

test('on the own profile there is nobody to add or block', async () => {
  routes['GET /api/profiles/ana_sp'] = () => json(200, { ...bia, id: '1', username: 'ana_sp', display_name: '', relation: 'self' })
  routes['GET /api/feed?author=1'] = () => json(200, { posts: [], next: null, newest: null })
  open('/pessoa/ana_sp')
  expect(await screen.findByRole('link', { name: 'Editar perfil' })).toHaveAttribute('href', '/perfil')
  expect(screen.queryByRole('button', { name: 'Bloquear' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 1, name: '@ana_sp' })).toBeInTheDocument()
  expect(await screen.findByText('Nenhuma publicação ainda.')).toBeInTheDocument()
})

test('the news of the public profile is told once', async () => {
  open('/feed')
  const notice = await screen.findByRole('region', { name: 'Agora você tem um perfil público' })
  expect(notice).toHaveTextContent('Sua foto, só os amigos veem.')
  await userEvent.click(within(notice).getByRole('button', { name: 'Entendi' }))
  expect(notice).not.toBeInTheDocument()
  cleanup()
  open('/feed')
  expect(await screen.findByRole('link', { name: 'Bia @bia_rj' })).toBeInTheDocument()
  expect(screen.queryByText('Agora você tem um perfil público')).not.toBeInTheDocument()
})

test('the notice opens the own profile, and waits for a @username', async () => {
  routes['GET /api/profiles/ana_sp'] = () => json(200, { ...bia, id: '1', username: 'ana_sp', relation: 'self' })
  routes['GET /api/feed?author=1'] = () => json(200, { posts: [], next: null, newest: null })
  open('/feed')
  await userEvent.click(await screen.findByRole('link', { name: 'Ver meu perfil' }))
  expect(await screen.findByRole('link', { name: 'Editar perfil' })).toBeInTheDocument()
  expect(screen.queryByText('Agora você tem um perfil público')).not.toBeInTheDocument()

  cleanup()
  localStorage.clear()
  routes['GET /api/me'] = () => json(200, me({ settings: { ...me().settings, username: null } }))
  open('/feed')
  expect(await screen.findByRole('link', { name: 'Bia @bia_rj' })).toBeInTheDocument()
  expect(screen.queryByText('Agora você tem um perfil público')).not.toBeInTheDocument()
})

test('shows what the person told about themselves, and nothing where they did not', async () => {
  open('/pessoa/bia_rj')
  const about = await card()
  expect(within(about).queryByRole('heading', { name: 'Idiomas' })).not.toBeInTheDocument()
  expect(within(about).queryByRole('heading', { name: 'Interesses' })).not.toBeInTheDocument()

  cleanup()
  person = { ...bia, country: 'BR', bio: 'Viagens e café ☕', languages: [{ code: 'pt', level: 'native' }, { code: 'hr', level: 'beginner' }], interests: ['travel', 'music'] }
  open('/pessoa/bia_rj')
  const told = await card()
  expect(told).toHaveTextContent('Brasil')
  expect(told).toHaveTextContent('Viagens e café ☕')
  expect(told).toHaveTextContent('Português · Nativo')
  expect(told).toHaveTextContent('Croata · Iniciante')
  expect(within(told).getByText('Viagens')).toBeInTheDocument()
})

test('a profile is reported with a reason', async () => {
  routes['POST /api/profiles/bia_rj/report'] = () => noContent()
  open('/pessoa/bia_rj')
  await userEvent.click(await screen.findByRole('button', { name: 'Denunciar perfil' }))
  expect(screen.getByRole('button', { name: 'Denunciar' })).toBeDisabled()
  await userEvent.click(screen.getByRole('radio', { name: 'Spam' }))
  await userEvent.click(screen.getByRole('button', { name: 'Denunciar' }))
  expect(await screen.findByText('Obrigado pela denúncia. Uma pessoa vai analisar.')).toBeInTheDocument()
  expect(bodiesTo('POST /api/profiles/bia_rj/report')).toEqual([{ reason: 'spam' }])
  await waitFor(() => expect(screen.getByRole('button', { name: 'Denunciar perfil' })).toHaveFocus())
})

test('the profile is filled in and saved in one go', async () => {
  routes['PATCH /api/me/settings'] = (init) => json(200, { ...me().settings, ...JSON.parse(String(init?.body)) })
  routes['GET /api/study/stats'] = () => fail(500, 'internal')
  open('/perfil')
  await userEvent.click(await screen.findByRole('button', { name: 'Editar perfil' }))
  await userEvent.selectOptions(screen.getByLabelText('País'), 'Croácia')
  await userEvent.type(screen.getByLabelText('Bio'), '  Oi! ')
  const add = () => screen.getByRole('combobox', { name: 'Adicionar idioma' })
  await userEvent.selectOptions(add(), 'Português')
  await userEvent.selectOptions(add(), 'Alemão')
  await userEvent.selectOptions(add(), 'Inglês')
  expect(screen.getByRole('combobox', { name: 'Nível de português' })).toHaveDisplayValue('Nativo')
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Nível de inglês' }), 'Avançado')
  await userEvent.click(screen.getByRole('button', { name: 'Tirar alemão' }))
  await waitFor(() => expect(add()).toHaveFocus())
  for (const name of ['Viagens', 'Música', 'Futebol', 'Livros', 'Arte']) await userEvent.click(screen.getByRole('checkbox', { name }))
  expect(screen.getByRole('checkbox', { name: 'Moda' })).toBeDisabled()
  await userEvent.click(screen.getByRole('checkbox', { name: 'Arte' }))
  expect(screen.getByRole('checkbox', { name: 'Moda' })).toBeEnabled()
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
  await waitFor(() => expect(bodiesTo('PATCH /api/me/settings')).toHaveLength(1))
  expect(bodiesTo('PATCH /api/me/settings')[0]).toMatchObject({
    country: 'HR',
    bio: 'Oi!',
    languages: [{ code: 'pt', level: 'native' }, { code: 'en', level: 'advanced' }],
    interests: ['travel', 'music', 'football', 'books'],
  })
})

test('a bio that is too long cannot be saved', async () => {
  routes['GET /api/study/stats'] = () => fail(500, 'internal')
  routes['GET /api/me'] = () => json(200, me({ settings: { ...me().settings, bio: 'ã'.repeat(160) } }))
  open('/perfil')
  await userEvent.click(await screen.findByRole('button', { name: 'Editar perfil' }))
  expect(screen.getByText('160/160')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Salvar' })).toBeEnabled()
  await userEvent.type(screen.getByLabelText('Bio'), 'b')
  expect(screen.getByRole('button', { name: 'Salvar' })).toBeDisabled()
})
