import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { Notice } from '../../components/Notice'
import { useMe } from './useAuth'

/** Shows the nested routes only to a logged in user, with their theme applied. */
export function RequireUser() {
  const me = useMe()
  const theme = me.data?.settings.theme

  useEffect(() => {
    if (!theme || theme === 'system') return
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  if (me.isPending) return <Notice>Carregando…</Notice>
  if (me.data === undefined) {
    return <Notice action={{ label: 'Tentar de novo', onClick: () => me.refetch() }}>{me.error?.message}</Notice>
  }
  if (me.data === null) return <Navigate to="/entrar" replace />
  return <Outlet />
}
