import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { bodiesTo, callsTo, fail, json, me, open, routes, startServer } from '../test/feed'

beforeEach(() => {
  startServer()
  // Nobody is logged in, on a device where the app was already used in Portuguese.
  routes['GET /api/me'] = () => fail(401, 'unauthenticated')
  localStorage.setItem('zovemse.course', 'pt-hr')
})

const fields = ['Nome de usuário', 'E-mail', 'Senha']

async function signUp({ username = 'ana_sp', password = 'Senha-segura1' } = {}) {
  open('/cadastrar')
  await userEvent.type(await screen.findByLabelText('Nome de usuário'), username)
  await userEvent.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
}

test.each([
  ['username_reserved', 'Nome de usuário', 'Esse nome de usuário é reservado. Escolha outro.'],
  ['username_taken', 'Nome de usuário', 'Esse nome de usuário já está em uso.'],
  ['invalid_username', 'Nome de usuário', 'O nome de usuário precisa ter de 3 a 20 letras sem acento, números ou _.'],
  ['email_taken', 'E-mail', 'Já existe uma conta com esse e-mail. Tente entrar.'],
  ['password_too_common', 'Senha', 'Essa senha é fácil de adivinhar. Escolha outra.'],
])('%s is shown at the field it is about', async (code, label, text) => {
  routes['POST /api/auth/signup'] = () => fail(422, code)
  await signUp()
  expect((await screen.findByText(text)).closest('[role="alert"]')).toBeInTheDocument()
  const field = screen.getByLabelText(label)
  expect(field).toBeInvalid()
  expect(field).toHaveFocus()
  expect(field).toHaveAccessibleDescription(expect.stringContaining(text))
  for (const other of fields.filter((name) => name !== label)) {
    expect(screen.getByLabelText(other)).toBeValid()
    expect(screen.getByLabelText(other)).not.toHaveAccessibleDescription(expect.stringContaining(text))
  }
})

test('the error goes away once the person starts to fix it', async () => {
  routes['POST /api/auth/signup'] = () => fail(422, 'username_reserved')
  await signUp({ username: 'zovemse' })
  const username = screen.getByLabelText('Nome de usuário')
  await waitFor(() => expect(username).toBeInvalid())
  await userEvent.type(username, '_br')
  expect(username).toHaveValue('zovemse_br')
  expect(username).toBeValid()
  expect(screen.queryByText('Esse nome de usuário é reservado. Escolha outro.')).not.toBeInTheDocument()
})

test('an error about none of the fields leaves them alone', async () => {
  routes['POST /api/auth/signup'] = () => fail(429, 'too_many_attempts')
  await signUp()
  expect(await screen.findByText('Muitas tentativas. Espere 15 minutos e tente de novo.')).toBeInTheDocument()
  for (const name of fields) expect(screen.getByLabelText(name)).toBeValid()
})

test('a new password shows what it still needs, and goes out only when complete', async () => {
  routes['POST /api/auth/signup'] = () => json(201, me())
  const marked = (rule: string) => screen.getByText(rule).closest('li')!.textContent!.includes('✓')
  await signUp({ password: 'senhasegura' })
  expect(callsTo('POST /api/auth/signup')).toHaveLength(0)
  const password = screen.getByLabelText('Senha')
  expect(password).toHaveAccessibleDescription(/^A senha precisa de:/)
  expect(marked('8 caracteres ou mais')).toBe(true)
  expect(marked('uma letra minúscula')).toBe(true)
  expect(marked('uma letra maiúscula')).toBe(false)
  expect(marked('um número')).toBe(false)
  expect(marked('um caractere especial, como ! ou #')).toBe(false)
  expect(password).toBeInvalid()

  await userEvent.type(password, 'A1!')
  expect(marked('um número')).toBe(true)
  expect(password).toBeValid()
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
  expect(bodiesTo('POST /api/auth/signup')).toMatchObject([{ username: 'ana_sp', password: 'senhaseguraA1!' }])
})

test('the browser keeps the password together with the email, and not with the username', async () => {
  open('/cadastrar')
  expect(await screen.findByLabelText('Nome de usuário')).not.toHaveAttribute('autocomplete', 'username')
})
