import { Navigate, Route, Routes } from 'react-router-dom'
import { Notice } from './components/Notice'
import { RequireUser, useAccountTheme } from './features/auth/RequireUser'
import { useMe } from './features/auth/useAuth'
import { CourseProvider, useTexts } from './features/courses/CourseProvider'
import { letterWasOpened } from './features/letter/opened'
import { errorText } from './i18n'
import { AuthPage } from './pages/AuthPage'
import { DeckPage } from './pages/DeckPage'
import { HomePage } from './pages/HomePage'
import { LetterPage } from './pages/LetterPage'
import { SettingsPage } from './pages/SettingsPage'
import { StudyPage } from './pages/StudyPage'
import { WelcomePage } from './pages/WelcomePage'

export function App() {
  useAccountTheme()
  return (
    <CourseProvider>
      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/entrar" element={<AuthPage key="login" mode="login" />} />
        <Route path="/cadastrar" element={<AuthPage key="signup" mode="signup" />} />
        <Route element={<RequireUser />}>
          <Route path="/baralhos/:id" element={<DeckPage />} />
          <Route path="/za-tebe" element={<LetterPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="/estudar" element={<StudyPage />} />
          <Route path="/estudar/:deck" element={<StudyPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CourseProvider>
  )
}

/** The same address welcomes visitors and is home for who is logged in. */
function Start() {
  const me = useMe()
  const t = useTexts()
  if (me.isPending) return <Notice>{t.loading}</Notice>
  if (me.data === undefined) {
    return <Notice action={{ label: t.retry, onClick: () => me.refetch() }}>{errorText(t, me.error)}</Notice>
  }
  if (me.data?.letter && !letterWasOpened()) return <Navigate to="/za-tebe" replace />
  return me.data ? <HomePage /> : <WelcomePage />
}
