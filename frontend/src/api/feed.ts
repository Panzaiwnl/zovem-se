import type { CharacterId } from '../features/characters/characters'
import type { AvatarColor } from '../features/profile/profile'
import { request } from './client'

export type Topic = 'slang' | 'question' | 'culture' | 'chat'
export type ReportReason = 'spam' | 'abuse' | 'sexual' | 'other'

export const topics: readonly Topic[] = ['chat', 'slang', 'question', 'culture']
export const reportReasons: readonly ReportReason[] = ['spam', 'abuse', 'sexual', 'other']

/** A post or a reply. The server never sends a photo of the author. */
export interface Post {
  id: string
  body: string
  language: string
  topic: Topic
  swearing: boolean
  created_at: string
  author: {
    id: string
    username: string
    display_name: string
    avatar: CharacterId | ''
    avatar_color: AvatarColor | ''
  }
  likes: number
  replies: number
  liked: boolean
  mine: boolean
  /** Under review. Only its author gets it. */
  hidden: boolean
  /** Set by the site: the text that takes the place of a post just reported or found to be gone. */
  notice?: 'reportThanks' | 'gone'
}

export interface Posts {
  posts: Post[]
  /** The cursor of the page after this one. */
  next: string | null
  /** Where counting the new ones starts. Null when there is none. */
  newest: string | null
}

export interface Thread {
  post: Post
  /** From the oldest to the newest. */
  replies: Post[]
  next: string | null
}

export interface ReplyDraft {
  /** Makes it safe to send the same text again. */
  client_id: string
  body: string
  swearing: boolean
}

export interface PostDraft extends ReplyDraft {
  language: string
  topic: Topic
}

const query = (params: Record<string, string | undefined>) => {
  const set = Object.entries(params).filter((entry): entry is [string, string] => !!entry[1])
  return set.length ? `?${new URLSearchParams(set)}` : ''
}

const postPath = (id: string) => `/posts/${encodeURIComponent(id)}`

/** A page of posts, of one language or of all of them, by everyone or by one person. */
export const fetchFeed = (language?: string, cursor?: string, author?: string) =>
  request<Posts>('GET', `/feed${query({ language, cursor, author })}`)

/** How many posts of others came after the cursor, up to 99. */
export const fetchNewCount = (language: string | undefined, since: string) =>
  request<{ count: number }>('GET', `/feed/new${query({ language, since })}`)

export const fetchPost = (id: string, cursor?: string) => request<Thread>('GET', `${postPath(id)}${query({ cursor })}`)

export const sendPost = (draft: PostDraft) => request<Post>('POST', '/feed', draft)

export const sendReply = (id: string, draft: ReplyDraft) => request<Post>('POST', `${postPath(id)}/replies`, draft)

export const deletePost = (id: string) => request<void>('DELETE', postPath(id))

export const setLike = (id: string, liked: boolean) =>
  request<{ likes: number; liked: boolean }>(liked ? 'PUT' : 'DELETE', `${postPath(id)}/like`)

export const reportPost = (id: string, reason: ReportReason) => request<void>('POST', `${postPath(id)}/report`, { reason })

/** Says that what one publishes is seen by everyone, and that one is 16 or older. */
export const acceptFeedTerms = () => request<void>('PUT', '/me/feed-terms')
