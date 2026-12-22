import { QueryClient } from '@tanstack/react-query'
import { expect, test } from 'vitest'
import { updatePost } from './cache'
import { tabsFor } from './languages'

test('the language studied and the one spoken come first among the seven', () => {
  expect(tabsFor('pt-hr')).toEqual(['hr', 'pt-BR', 'es-AR', 'it', 'en-GB', 'ja', 'fr-FR'])
  expect(tabsFor('fr-pt')).toEqual(['pt-BR', 'fr-FR', 'hr', 'es-AR', 'it', 'en-GB', 'ja'])
})

test('a post changes wherever it is kept, on a list or on its own page', () => {
  const client = new QueryClient()
  const post = { id: 'p1', likes: 0, liked: false }
  const other = { id: 'p2', likes: 2, liked: false }
  client.setQueryData(['account', 'feed', 'list', 'all'], { pages: [{ posts: [post, other] }], pageParams: [undefined] })
  client.setQueryData(['account', 'feed', 'post', 'p1'], { post, replies: [other] })

  updatePost(client, 'p1', { likes: 1, liked: true })

  expect(client.getQueryData(['account', 'feed', 'list', 'all'])).toEqual({ pages: [{ posts: [{ ...post, likes: 1, liked: true }, other] }], pageParams: [undefined] })
  expect(client.getQueryData(['account', 'feed', 'post', 'p1'])).toEqual({ post: { ...post, likes: 1, liked: true }, replies: [other] })
})
