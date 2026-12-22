import type { QueryClient } from '@tanstack/react-query'
import type { Post } from '../../api/feed'

export const feedKey = ['account', 'feed'] as const

/** The list of a tab: a language, or "all". */
export const listKey = (tab: string) => [...feedKey, 'list', tab] as const

/** What one person posted, on their profile. */
export const authorKey = (id: string) => [...feedKey, 'author', id] as const

/** A post with its replies. */
export const threadKey = (id: string) => [...feedKey, 'post', id] as const

/**
 * Changes a post wherever a query under `feedKey` keeps it: in the pages of a
 * list, on its own page or among replies.
 */
export function updatePost(client: QueryClient, id: string, changes: Partial<Post>) {
  const change = (data: unknown): unknown => {
    if (Array.isArray(data)) return data.map(change)
    if (typeof data !== 'object' || data === null) return data
    if ('id' in data && data.id === id && 'likes' in data) return { ...data, ...changes }
    return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, change(value)]))
  }
  client.setQueriesData({ queryKey: feedKey }, change)
}

/** Takes posts out of every list and reply under `feedKey`. The page of a post that goes is forgotten. */
export function removePosts(client: QueryClient, gone: (post: Post) => boolean) {
  const isGone = (data: unknown) => typeof data === 'object' && data !== null && 'likes' in data && gone(data as Post)
  client.removeQueries({
    queryKey: feedKey,
    predicate: (query) => isGone((query.state.data as { pages?: { post?: Post }[] } | undefined)?.pages?.[0]?.post),
  })
  const change = (data: unknown): unknown => {
    if (Array.isArray(data)) return data.filter((item) => !isGone(item)).map(change)
    if (typeof data !== 'object' || data === null) return data
    return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, change(value)]))
  }
  client.setQueriesData({ queryKey: feedKey }, change)
}
