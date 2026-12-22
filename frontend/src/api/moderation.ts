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

export interface Decision {
  action: 'keep' | 'remove'
  /** Stops the author for seven days or for good. Goes with "remove". */
  suspend?: 'week' | 'forever'
}

/** The most reported first. Only the moderator gets them. */
export const fetchCases = () => request<{ cases: Case[] }>('GET', '/moderation')

export const decide = (postID: string, decision: Decision) => request<void>('POST', `/moderation/${encodeURIComponent(postID)}`, decision)
