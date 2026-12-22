import { useQuery } from '@tanstack/react-query'
import { fetchQueue, fetchStats } from '../../api/study'
import { useCourse } from '../courses/CourseProvider'
import { questsOf } from './progress'

/** What waits today: cards to review and quests left to do. */
export function useToday() {
  const { code, isSaving } = useCourse()
  const today = useQuery({ queryKey: ['account', 'today', code], queryFn: () => fetchQueue('all'), enabled: !isSaving })
  const stats = useQuery({ queryKey: ['account', 'stats'], queryFn: fetchStats })
  const due = today.data?.cards.filter((card) => !card.new).length ?? 0
  const quests = stats.data && today.data ? questsOf(stats.data, today.data.cards.length) : []
  return { due, questsLeft: quests.filter((quest) => quest.done < quest.target).length }
}
