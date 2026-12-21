import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import type { StudyQueue, StudyStats } from '../../api/study'
import { loadEffects, playEffect } from '../practice/effects'
import { badgesOf, levelOf, questsOf, useDailyGoal, xpOf } from './progress'

/**
 * What the person has just earned, comparing the totals before and after. Only
 * the biggest: a level, then a badge, then a quest of the day.
 */
export function rewardOf(before: StudyStats, after: StudyStats, goal: number, waiting: number) {
  if (levelOf(xpOf(after)).level > levelOf(xpOf(before)).level) return 'level'
  // The badge of the story is not in the totals, so it makes no sound.
  const badges = (stats: StudyStats) => badgesOf(stats, 0, goal).filter((b) => b.earned).length
  if (badges(after) > badges(before)) return 'badge'
  const quests = (stats: StudyStats) => questsOf(stats, waiting).filter((q) => q.done >= q.target).length
  if (quests(after) > quests(before)) return 'quest'
}

/** Plays a sound when new totals bring a reward. The first totals to arrive are silent. */
export function useRewardSound(stats: StudyStats | undefined, course: string) {
  const { goal } = useDailyGoal()
  const client = useQueryClient()
  const last = useRef<StudyStats>()
  useEffect(loadEffects, [])
  useEffect(() => {
    const before = last.current
    last.current = stats
    if (!before || !stats || before === stats) return
    // Without the queue at hand, the review quest waits for its ten cards.
    const waiting = client.getQueryData<StudyQueue>(['account', 'today', course])?.cards.length ?? 10
    const reward = rewardOf(before, stats, goal, waiting)
    if (reward) playEffect(reward)
  }, [stats, goal, client, course])
}
