import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { bodiesTo, callsTo, json, open, post, routes, startServer } from '../../test/feed'

beforeEach(() => {
  startServer()
  routes['GET /api/feed'] = () => json(200, { posts: [], next: null, newest: null })
  routes['POST /api/feed'] = (init) => json(201, post('9', JSON.parse(String(init?.body)).body, { mine: true }))
})

async function openPicker() {
  open('/feed')
  const field = await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'Sua publicação' })
  await userEvent.click(field)
  return field
}

const trigger = () => screen.getByRole('button', { name: 'Emojis' })
const panel = () => screen.getByRole('dialog', { name: 'Emojis' })

test('puts the emoji where the cursor was and publishes it', async () => {
  const field = await openPicker()
  await userEvent.type(field, 'Bok brate')
  field.setSelectionRange(3, 3)
  await userEvent.click(trigger())
  await userEvent.click(await within(panel()).findByRole('button', { name: 'rosto risonho' }))
  await userEvent.click(within(panel()).getByRole('button', { name: 'rosto risonho' }))
  expect(field).toHaveValue('Bok😀😀 brate')
  expect(screen.getByText('11/280')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
  await waitFor(() => expect(bodiesTo('POST /api/feed')).toHaveLength(1))
  expect(bodiesTo('POST /api/feed')[0].body).toBe('Bok😀😀 brate')
  await waitFor(() => expect(field).toHaveValue(''))
})

test('typing goes on after the emoji', async () => {
  const field = await openPicker()
  await userEvent.type(field, 'ab')
  field.setSelectionRange(1, 1)
  await userEvent.click(trigger())
  await userEvent.click(await within(panel()).findByRole('button', { name: 'rosto risonho' }))
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog', { name: 'Emojis' })).not.toBeInTheDocument()
  expect(trigger()).toHaveFocus()
  field.focus()
  expect(field.selectionStart).toBe(3)
})

test('Enter in the search picks the first one and does not publish', async () => {
  const field = await openPicker()
  await userEvent.type(field, 'Oi ')
  await userEvent.click(trigger())
  await within(panel()).findByRole('button', { name: 'rosto risonho' })
  await userEvent.type(within(panel()).getByRole('searchbox'), 'pizza{Enter}')
  expect(field).toHaveValue('Oi 🍕')
  expect(callsTo('POST /api/feed')).toHaveLength(0)
  await userEvent.clear(within(panel()).getByRole('searchbox'))
  await userEvent.type(within(panel()).getByRole('searchbox'), 'xyzxyz{Enter}')
  expect(within(panel()).getByText('Nenhum emoji encontrado.')).toBeInTheDocument()
  expect(field).toHaveValue('Oi 🍕')
})

test('remembers the tone and the recent ones', async () => {
  const field = await openPicker()
  await userEvent.click(trigger())
  await userEvent.click(await within(panel()).findByRole('button', { name: 'Médio' }))
  await userEvent.click(within(panel()).getByRole('button', { name: 'mão acenando' }))
  expect(field).toHaveValue('👋🏽')
  await userEvent.click(trigger())
  await userEvent.click(trigger())
  const recent = await within(panel()).findByRole('group', { name: 'Recentes' })
  expect(within(recent).getAllByRole('button').map((button) => button.textContent)).toEqual(['👋🏽'])
  expect(within(recent).getByRole('button', { name: 'mão acenando' })).toBeInTheDocument()
})

test('the arrows move between the emoji', async () => {
  await openPicker()
  await userEvent.click(trigger())
  await userEvent.click(await within(panel()).findByRole('button', { name: 'Bandeiras' }))
  const [first, second] = within(within(panel()).getByRole('group', { name: 'Bandeiras' })).getAllByRole('button')
  first.focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(second).toHaveFocus()
  expect(first).toHaveAttribute('tabindex', '-1')
})
