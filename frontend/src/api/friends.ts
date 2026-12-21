import type { CharacterId } from '../features/characters/characters'
import type { AvatarColor } from '../features/profile/profile'
import { request } from './client'

export interface LastMessage {
  body: string
  created_at: string
  mine: boolean
}

export interface Friend {
  id: string
  username: string
  display_name: string
  avatar: CharacterId | ''
  avatar_color: AvatarColor | ''
  /** Only set for accepted friends who uploaded a photo. */
  avatar_photo: string | null
  course_code: string
  since: string
  unread?: number
  last_message?: LastMessage
}

export interface FriendsData {
  friends: Friend[]
  incoming: Friend[]
  outgoing: Friend[]
  blocked: Friend[]
}

export const fetchFriends = () => request<FriendsData>('GET', '/friends')

export const sendFriendRequest = (username: string) =>
  request<{ status: 'pending' | 'accepted' }>('POST', '/friends/requests', { username })

export const acceptFriend = (id: string) => request<void>('POST', `/friends/${encodeURIComponent(id)}/accept`)

export const removeFriend = (id: string) => request<void>('DELETE', `/friends/${encodeURIComponent(id)}`)

export const blockFriend = (id: string) => request<void>('POST', `/friends/${encodeURIComponent(id)}/block`)

export const friendPhotoOf = (friend: Pick<Friend, 'id' | 'avatar_photo'>) =>
  friend.avatar_photo ? `/api/users/${encodeURIComponent(friend.id)}/photo?v=${friend.avatar_photo}` : undefined
