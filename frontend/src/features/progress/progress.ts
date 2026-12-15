import { useState } from 'react'
import type { StudyStats } from '../../api/study'

/**
 * Experience comes from the answers the server already keeps: 10 points for a
 * right one and 2 for trying. Nothing else is stored, so it is the same on
 * every device and cannot be counted twice.
 */
export const xpOf = (stats: Pick<StudyStats, 'total_answers' | 'total_right'>) =>
  10 * stats.total_right + 2 * (stats.total_answers - stats.total_right)

/** Each level asks 100 points more than the one before: 100, 200, 300… */
export function levelOf(xp: number) {
  let level = 1
  let floor = 0
  while (xp >= floor + 100 * level) {
    floor += 100 * level
    level++
  }
  return { level, into: xp - floor, needed: 100 * level }
}

/** Answers a day the person wants to give, kept on this device. */
export const goals = [10, 20, 30, 50] as const
const goalKey = 'zovemse.goal'

export function useDailyGoal() {
  const [goal, setGoal] = useState<number>(() => {
    const saved = Number(localStorage.getItem(goalKey))
    return (goals as readonly number[]).includes(saved) ? saved : 20
  })
  return [
    goal,
    (next: number) => {
      localStorage.setItem(goalKey, String(next))
      setGoal(next)
    },
  ] as const
}

export type BadgeId =
  | 'first-answer'
  | 'streak-3'
  | 'streak-7'
  | 'streak-30'
  | 'answers-100'
  | 'answers-500'
  | 'answers-1000'
  | 'known-10'
  | 'known-50'
  | 'first-episode'
  | 'goal-met'

export interface Badge {
  id: BadgeId
  earned: boolean
  /** How far along, from 0 to 1, for the ones still to earn. */
  progress: number
}

const share = (value: number, target: number) => Math.min(1, value / target)

/**
 * Badges come from the totals of the answers, the best streak and the story.
 * They never go away: the best streak and the totals only grow.
 */
export function badgesOf(stats: StudyStats, episodesFinished: number, goal: number): Badge[] {
  const rules: [BadgeId, number, number][] = [
    ['first-answer', stats.total_answers, 1],
    ['streak-3', stats.best_streak, 3],
    ['streak-7', stats.best_streak, 7],
    ['streak-30', stats.best_streak, 30],
    ['answers-100', stats.total_answers, 100],
    ['answers-500', stats.total_answers, 500],
    ['answers-1000', stats.total_answers, 1000],
    ['known-10', stats.known_cards, 10],
    ['known-50', stats.known_cards, 50],
    ['first-episode', episodesFinished, 1],
    ['goal-met', stats.answers_today, goal],
  ]
  return rules.map(([id, value, target]) => ({ id, earned: value >= target, progress: share(value, target) }))
}
