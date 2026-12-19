import { expect, test } from 'vitest'
import type { StudyStats } from '../../api/study'
import { hasIcon } from '../../components/Icon'
import { badgesOf, levelOf, xpOf } from './progress'

const stats = (extra: Partial<StudyStats> = {}): StudyStats => ({
  streak: 0,
  studied_today: false,
  answers_today: 0,
  right_today: 0,
  total_answers: 0,
  total_right: 0,
  known_cards: 0,
  days_studied: 0,
  best_streak: 0,
  ...extra,
})

test('right answers are worth more than wrong ones, and both count', () => {
  expect(xpOf({ total_answers: 0, total_right: 0 })).toBe(0)
  expect(xpOf({ total_answers: 10, total_right: 7 })).toBe(76)
})

test('each level asks a hundred points more than the last', () => {
  expect(levelOf(0)).toEqual({ level: 1, into: 0, needed: 100 })
  expect(levelOf(99)).toEqual({ level: 1, into: 99, needed: 100 })
  expect(levelOf(100)).toEqual({ level: 2, into: 0, needed: 200 })
  expect(levelOf(350)).toEqual({ level: 3, into: 50, needed: 300 })
})

test('badges come from the totals, the best streak and the story', () => {
  const earned = (s: StudyStats, episodes = 0, goal = 20) =>
    badgesOf(s, episodes, goal)
      .filter((b) => b.earned)
      .map((b) => b.id)
  expect(earned(stats())).toEqual([])
  expect(earned(stats({ total_answers: 120, best_streak: 8, streak: 0 }))).toEqual(['first-answer', 'streak-3', 'streak-7', 'answers-100'])
  expect(earned(stats({ total_answers: 1, answers_today: 10 }), 1, 10)).toEqual(['first-answer', 'first-episode', 'goal-met'])
  const half = badgesOf(stats({ total_answers: 50 }), 0, 20).find((b) => b.id === 'answers-100')!
  expect(half.progress).toBe(0.5)
})

test('every badge has its medal', () => {
  const badges = badgesOf(stats(), 0, 10)
  expect(badges.filter((badge) => !hasIcon(badge.id))).toEqual([])
})
