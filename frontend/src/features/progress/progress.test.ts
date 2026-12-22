import { expect, test } from 'vitest'
import type { StudyStats } from '../../api/study'
import { hasIcon } from '../../components/Icon'
import { answersToday, badgesOf, levelOf, longestRun, questsOf, roundXp, xpOf } from './progress'
import { rewardOf } from './useRewardSound'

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
  best_day: 0,
  rounds_today: 0,
  round_questions_today: 0,
  best_run_today: 0,
  total_rounds: 0,
  total_round_questions: 0,
  total_round_right: 0,
  ...extra,
})

test('only the biggest reward makes a sound', () => {
  const before = stats({ total_answers: 5, total_right: 5, answers_today: 5 })
  expect(rewardOf(before, before, 20, 10)).toBeUndefined()
  expect(rewardOf(before, { ...before, rounds_today: 1, total_rounds: 1 }, 20, 10)).toBe('quest')
  expect(rewardOf(before, { ...before, rounds_today: 1, total_rounds: 1, best_streak: 3 }, 20, 10)).toBe('badge')
  expect(rewardOf(before, { ...before, rounds_today: 1, total_rounds: 1, total_answers: 10, total_right: 10 }, 20, 10)).toBe('level')
  // A new day starts the quests again, without a sound.
  expect(rewardOf({ ...before, rounds_today: 1 }, { ...before, answers_today: 0 }, 20, 10)).toBeUndefined()
})

test('right answers are worth more than wrong ones, and both count', () => {
  expect(xpOf(stats())).toBe(0)
  expect(xpOf(stats({ total_answers: 10, total_right: 7 }))).toBe(76)
})

test('a finished round gives the points it promises, and counts for the goal', () => {
  const after = stats({ total_rounds: 1, total_round_questions: 12, total_round_right: 9, round_questions_today: 12, answers_today: 3 })
  expect(xpOf(after)).toBe(106)
  expect(roundXp(12, 9)).toBe(106)
  expect(answersToday(after)).toBe(15)
})

test('the longest run stops at a wrong answer', () => {
  expect(longestRun([])).toBe(0)
  expect(longestRun([true, true, false, true, true, true, false])).toBe(3)
})

test('quests never ask for more cards than there are', () => {
  const review = (s: StudyStats, waiting: number) => questsOf(s, waiting).find((q) => q.id === 'review')
  expect(review(stats(), 0)).toBeUndefined()
  expect(review(stats(), 4)).toEqual({ id: 'review', done: 0, target: 4 })
  expect(review(stats({ answers_today: 4 }), 0)).toEqual({ id: 'review', done: 4, target: 4 })
  expect(review(stats({ answers_today: 25 }), 30)).toEqual({ id: 'review', done: 10, target: 10 })
  expect(questsOf(stats({ rounds_today: 3, best_run_today: 2 }), 0)).toEqual([
    { id: 'round', done: 1, target: 1 },
    { id: 'run', done: 2, target: 5 },
  ])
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
  expect(earned(stats({ total_answers: 1, answers_today: 10, best_day: 10 }), 1, 10)).toEqual(['first-answer', 'first-episode', 'goal-met'])
  const half = badgesOf(stats({ total_answers: 50 }), 0, 20).find((b) => b.id === 'answers-100')!
  expect(half.progress).toBe(0.5)
})

test('the badge of the goal stays on the days after, and rings only once', () => {
  const met = stats({ total_answers: 500, answers_today: 20, best_day: 20 })
  const nextDay = { ...met, answers_today: 0 }
  const goalMet = (s: StudyStats) => badgesOf(s, 0, 20).find((b) => b.id === 'goal-met')!.earned
  expect(goalMet(met)).toBe(true)
  expect(goalMet(nextDay)).toBe(true)
  expect(rewardOf({ ...met, answers_today: 19, best_day: 19 }, met, 20, 10)).toBe('badge')
  expect(rewardOf({ ...nextDay, answers_today: 19 }, { ...nextDay, answers_today: 20 }, 20, 10)).toBeUndefined()
})

test('every badge has its medal', () => {
  const badges = badgesOf(stats(), 0, 10)
  expect(badges.filter((badge) => !hasIcon(badge.id))).toEqual([])
})
