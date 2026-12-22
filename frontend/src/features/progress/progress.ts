import type { StudyStats } from '../../api/study'
import { useMe, useSaveSettings } from '../auth/useAuth'

const pointsOf = (answers: number, right: number) => 10 * right + 2 * (answers - right)

/** What a finished round of exercises is worth: its answers and 10 points for reaching the end. */
export const roundXp = (questions: number, right: number) => pointsOf(questions, right) + 10

/**
 * Experience comes from the answers and the rounds of exercises the server
 * keeps: 10 points for a right answer, 2 for trying and 10 for each round
 * finished. Only totals are used, so it is the same on every device and cannot
 * be counted twice.
 */
export const xpOf = (
  stats: Pick<StudyStats, 'total_answers' | 'total_right' | 'total_rounds' | 'total_round_questions' | 'total_round_right'>,
) =>
  pointsOf(stats.total_answers, stats.total_right) +
  pointsOf(stats.total_round_questions, stats.total_round_right) +
  10 * stats.total_rounds

/** What counts for the goal of the day: cards graded and questions of exercises. */
export const answersToday = (stats: StudyStats) => stats.answers_today + stats.round_questions_today

/** The most right answers one after the other. */
export function longestRun(answers: boolean[]) {
  let best = 0
  let run = 0
  for (const right of answers) {
    run = right ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

export type QuestId = 'round' | 'run' | 'review'

export interface Quest {
  id: QuestId
  done: number
  target: number
}

/**
 * The quests of the day, all from today's totals. `waiting` is how many cards
 * there are to review now: nobody is asked for more than they have, and with
 * no cards at all that quest is left out.
 */
export function questsOf(stats: StudyStats, waiting: number): Quest[] {
  const quests: Quest[] = [
    { id: 'round', done: stats.rounds_today, target: 1 },
    { id: 'run', done: stats.best_run_today, target: 5 },
    { id: 'review', done: stats.answers_today, target: Math.min(10, stats.answers_today + waiting) },
  ]
  return quests.filter((q) => q.target > 0).map((q) => ({ ...q, done: Math.min(q.done, q.target) }))
}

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

/**
 * Answers a day the person wants to give. It is kept in the account; the one
 * kept on the device, from before, counts until another is chosen.
 */
export const goals = [10, 20, 30, 50] as const
const goalKey = 'zovemse.goal'

export function useDailyGoal() {
  const { data: me } = useMe()
  const save = useSaveSettings()
  const kept = Number(localStorage.getItem(goalKey))
  const before = (goals as readonly number[]).includes(kept) ? kept : 20
  // What was just chosen shows up before the server answers.
  const goal = (save.isPending ? save.variables.daily_goal : undefined) ?? me?.settings.daily_goal ?? before
  return { goal, setGoal: (next: number) => save.mutate({ daily_goal: next }), saved: save.isSuccess, error: save.error }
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
 * Badges come from the totals of the answers, the best streak, the best day and
 * the story. These only grow, so badges do not go away. Only choosing a goal
 * that was never met puts its badge back to be earned.
 */
export function badgesOf(stats: Pick<StudyStats, 'total_answers' | 'best_streak' | 'known_cards' | 'best_day'>, episodesFinished: number, goal: number): Badge[] {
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
    ['goal-met', stats.best_day, goal],
  ]
  return rules.map(([id, value, target]) => ({ id, earned: value >= target, progress: share(value, target) }))
}

/**
 * The badges others see. The ones of the story and of the goal are left out: the
 * first is only known on the device, and the second would tell the goal.
 */
export const earnedBy = (person: Pick<StudyStats, 'total_answers' | 'best_streak' | 'known_cards'>) =>
  badgesOf({ ...person, best_day: 0 }, 0, Infinity)
    .filter((badge) => badge.earned)
    .map((badge) => badge.id)
