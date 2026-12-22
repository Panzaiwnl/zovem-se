import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query'
import { type Post, setLike } from '../../api/feed'
import { feedKey, updatePost } from './cache'

type Like = Pick<Post, 'liked' | 'likes'>

/** While taps are on their way: what the screen shows and what the server last answered. */
const pending = new WeakMap<QueryClient, Map<string, { shown: Like; kept: Like }>>()

/**
 * The heart changes at once. Taps on the same post are sent one after the other,
 * and only the answer to the last one changes the screen.
 */
export function useLike(post: Post) {
  const client = useQueryClient()
  const key = [...feedKey, 'like', post.id]
  const posts = pending.get(client) ?? new Map<string, { shown: Like; kept: Like }>()
  pending.set(client, posts)
  const isLast = () => client.isMutating({ mutationKey: key }) === 1

  const like = useMutation({
    mutationKey: key,
    scope: { id: `like-${post.id}` },
    mutationFn: (liked: boolean) => setLike(post.id, liked),
    onSuccess: (answer) => {
      const entry = posts.get(post.id)
      if (entry) entry.kept = answer
      if (isLast()) updatePost(client, post.id, answer)
    },
    onError: () => {
      const entry = posts.get(post.id)
      if (entry && isLast()) updatePost(client, post.id, entry.kept)
    },
  })

  function toggle() {
    const now = { liked: post.liked, likes: post.likes }
    // The screen may not have caught up with the tap before.
    const entry = (client.isMutating({ mutationKey: key }) && posts.get(post.id)) || { shown: now, kept: now }
    const liked = !entry.shown.liked
    entry.shown = { liked, likes: entry.shown.likes + (liked ? 1 : -1) }
    posts.set(post.id, entry)
    updatePost(client, post.id, entry.shown)
    like.mutate(liked)
  }

  return { toggle, error: like.error }
}
