import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { Notice } from '../../components/Notice'
import { errorText } from '../../i18n'
import { useTexts } from '../courses/CourseProvider'
import { useMe } from './useAuth'

/** Shows the nested routes only to a logged in user. */
export function RequireUser() {
  const me = useMe()
  const t = useTexts()
  if (me.isPending) return <Notice>{t.loading}</Notice>
  if (me.data === undefined) {
    return <Notice action={{ label: t.retry, onClick: () => me.refetch() }}>{errorText(t, me.error)}</Notice>
  }
  if (me.data === null) return <Navigate to="/entrar" replace />
  return <Outlet />
}

/** Applies the theme from the account. Visitors get the system one. */
export function useAccountTheme() {
  const theme = useMe().data?.settings.theme
  useEffect(() => {
    if (!theme || theme === 'system') return
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])
}
