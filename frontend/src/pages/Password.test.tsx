import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { bodiesTo, fail, json, me, noContent, open, routes, startServer } from '../test/feed'

beforeEach(() => {
  startServer()
  routes['GET /api/auth/options'] = () => json(200, { password_reset: true })
})

/** Nobody is logged in, on a device where the app was already used in Portuguese. */
function visitor() {
  routes['GET /api/me'] = () => fail(401, 'unauthenticated')
  localStorage.setItem('zovemse.course', 'pt-hr')
}

test('changes the password in the settings', async () => {
  let answer = () => fail(403, 'wrong_password')
  routes['PUT /api/me/password'] = () => answer()
  open('/configuracoes')
  await userEvent.click(await screen.findByRole('button', { name: 'Trocar a senha' }))
  await userEvent.type(screen.getByLabelText('Senha atual'), 'senha-errada')
  await userEvent.type(screen.getByLabelText('Senha nova'), 'Outra-bem-boa2')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
  expect(await screen.findByText('A senha atual não está certa.')).toBeInTheDocument()

  answer = noContent
  await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
  expect(await screen.findByText('Senha trocada. Sua conta saiu dos outros aparelhos.')).toBeInTheDocument()
  expect(bodiesTo('PUT /api/me/password')[1]).toEqual({ current: 'senha-errada', password: 'Outra-bem-boa2' })
  // Nothing typed stays on the screen.
  await userEvent.click(screen.getByRole('button', { name: 'Trocar a senha' }))
  expect(screen.getByLabelText('Senha atual')).toHaveValue('')
})

test('leaves the account on the other devices', async () => {
  routes['DELETE /api/me/sessions'] = noContent
  open('/configuracoes')
  await userEvent.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos' }))
  expect(await screen.findByText('Pronto: sua conta só está aberta neste aparelho.')).toBeInTheDocument()
})

test('offers the link only when emails work', async () => {
  visitor()
  routes['GET /api/auth/options'] = () => json(200, { password_reset: false })
  const client = open('/entrar')
  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  await waitFor(() => expect(client.getQueryData(['auth-options'])).toEqual({ password_reset: false }))
  expect(screen.queryByRole('link', { name: 'Esqueci a senha' })).not.toBeInTheDocument()
})

test('asks for a link to choose a new password', async () => {
  visitor()
  routes['POST /api/auth/forgot'] = noContent
  open('/entrar')
  await userEvent.click(await screen.findByRole('link', { name: 'Esqueci a senha' }))
  await userEvent.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
  await userEvent.click(screen.getByRole('button', { name: 'Enviar link' }))
  expect(await screen.findByText(/Se houver uma conta com esse e-mail/)).toBeInTheDocument()
  expect(bodiesTo('POST /api/auth/forgot')).toEqual([{ email: 'ana@exemplo.com' }])
})

test('the link leads to a new password', async () => {
  visitor()
  let answer = () => fail(422, 'password_too_common')
  routes['POST /api/auth/reset'] = () => answer()
  open('/nova-senha#segredo')
  await userEvent.type(await screen.findByLabelText('Senha nova'), 'Outra-bem-boa2')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
  expect(await screen.findByText('Essa senha é fácil de adivinhar. Escolha outra.')).toBeInTheDocument()
  answer = noContent
  await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
  expect(await screen.findByText('Senha trocada. Agora é só entrar com ela.')).toBeInTheDocument()
  expect(bodiesTo('POST /api/auth/reset')[1]).toEqual({ token: 'segredo', password: 'Outra-bem-boa2' })
})

test('an old link offers another one', async () => {
  // Also with an account open in this browser.
  routes['GET /api/me'] = () => json(200, me())
  routes['POST /api/auth/reset'] = () => fail(422, 'invalid_reset')
  open('/nova-senha#velho')
  await userEvent.type(await screen.findByLabelText('Senha nova'), 'Outra-bem-boa2')
  await userEvent.click(screen.getByRole('button', { name: 'Salvar senha' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Esse link não vale mais.')
  expect(screen.getByRole('link', { name: 'Pedir outro link' })).toHaveAttribute('href', '/esqueci-a-senha')
})
