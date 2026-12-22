import { request } from './client'
import type { Post, ReportReason } from './feed'

/** A reported post or reply, waiting for a decision. */
export interface Case {
  post: Post
  status: 'visible' | 'hidden' | 'removed'
  /** The author cannot publish now. */
  suspended: boolean
  reasons: Record<ReportReason, number>
  reports: number
}

/** A reported profile, as it is now. */
export interface ProfileCase {
  id: string
  username: string
  display_name: string
  bio: string
  suspended: boolean
  reasons: Record<ReportReason, number>
  reports: number
}

export interface Cases {
  cases: Case[]
  profiles: ProfileCase[]
}

export interface Decision {
  /** On a profile, "remove" erases the bio. */
  action: 'keep' | 'remove'
  /** Stops the author for seven days or for good. Goes with "remove". */
  suspend?: 'week' | 'forever'
}

/** The most reported first. Only the moderator gets them. */
export const fetchCases = () => request<Cases>('GET', '/moderation')

export const decide = (postID: string, decision: Decision) => request<void>('POST', `/moderation/${encodeURIComponent(postID)}`, decision)

export const decideProfile = (userID: string, decision: Decision) =>
  request<void>('POST', `/moderation/profiles/${encodeURIComponent(userID)}`, decision)
