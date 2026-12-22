import { useQuery } from '@tanstack/react-query'
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'
import { type Course, fetchCourses } from '../../api/decks'
import { type Texts, textsFor } from '../../i18n'
import { useMe, useSaveSettings } from '../auth/useAuth'
import { cityOf } from './city'

const storageKey = 'zovemse.course'

/** First guess for a new visitor, from the browser language. */
function initialCourse() {
  const saved = localStorage.getItem(storageKey)
  if (saved) return saved
  const language = navigator.language.slice(0, 2).toLowerCase()
  // Who speaks another language of the app starts with Portuguese.
  return ['hr', 'es', 'it', 'en', 'fr', 'ja'].includes(language) ? `${language}-pt` : 'pt-hr'
}

interface CourseContext {
  /** Selected course: the account's one, or this device's for visitors. */
  code: string
  /** Undefined while the list loads. */
  course: Course | undefined
  courses: Course[]
  choose: (code: string) => void
  clearError: () => void
  isSaving: boolean
  error: unknown
  /** Interface texts in the language the person speaks. */
  t: Texts
}

const Context = createContext<CourseContext | null>(null)

export function CourseProvider({ children }: { children: ReactNode }) {
  const { data: me } = useMe()
  const save = useSaveSettings()
  const [local, setLocal] = useState(initialCourse)
  const list = useQuery({ queryKey: ['courses'], queryFn: fetchCourses, staleTime: Infinity })

  // The account with the letter only sees the app in Croatian.
  const courses = (list.data ?? []).filter((c) => !me?.letter || c.base_language === 'hr')
  const pending = save.isPending ? save.variables?.course_code : undefined
  const wanted = pending ?? me?.settings.course_code ?? local
  // A course saved on this device may no longer exist.
  const course = courses.find((c) => c.code === wanted) ?? courses[0]
  const code = course?.code ?? wanted
  // Course codes start with the language of whoever studies them.
  const t = textsFor(course?.base_language ?? code)

  useEffect(() => {
    document.documentElement.lang = t.lang
  }, [t])

  // The page takes the colors of the city.
  const city = cityOf(course?.target_language ?? code.split('-')[1])
  useEffect(() => {
    document.documentElement.dataset.city = city
  }, [city])

  // Keep the interface language after logging out.
  useEffect(() => {
    if (!me) return
    localStorage.setItem(storageKey, me.settings.course_code)
    setLocal(me.settings.course_code)
  }, [me])

  function choose(next: string) {
    if (next === code) return
    if (me) {
      save.mutate({ course_code: next })
    } else {
      localStorage.setItem(storageKey, next)
      setLocal(next)
    }
  }

  return (
    <Context.Provider
      value={{ code, course, courses, choose, clearError: save.reset, isSaving: save.isPending, error: list.error ?? save.error, t }}
    >
      {children}
    </Context.Provider>
  )
}

export function useCourse() {
  const value = useContext(Context)
  if (!value) throw new Error('useCourse needs a CourseProvider')
  return value
}

export const useTexts = () => useCourse().t
