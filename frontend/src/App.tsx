import { lazy, type ReactNode, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Notice } from './components/Notice'
import { WithMenu } from './components/WithMenu'
import { RequireUser, useAccountTheme } from './features/auth/RequireUser'
import { useMe } from './features/auth/useAuth'
import { CourseProvider, useTexts } from './features/courses/CourseProvider'
import { letterWasOpened } from './features/letter/opened'
import { errorText } from './i18n'
import { AuthPage } from './pages/AuthPage'
import { EditCardPage, NewCardPage } from './pages/CardPage'
import { CulturePage } from './pages/CulturePage'
import { DeckPage } from './pages/DeckPage'
import { EpisodePage } from './pages/EpisodePage'
import { FeedPage } from './pages/FeedPage'
import { ForgotPage } from './pages/ForgotPage'
import { FriendsPage } from './pages/FriendsPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LetterPage } from './pages/LetterPage'
import { ModerationPage } from './pages/ModerationPage'
import { MorePage } from './pages/MorePage'
import { PersonPage } from './pages/PersonPage'
import { PostPage } from './pages/PostPage'
import { PracticePage } from './pages/PracticePage'
import { ProfilePage } from './pages/ProfilePage'
import { QuestsPage } from './pages/QuestsPage'
import { ResetPage } from './pages/ResetPage'
import { SettingsPage } from './pages/SettingsPage'
import { StudyPage } from './pages/StudyPage'
import { TrainPage } from './pages/TrainPage'

// To look at the characters while developing. Left out of the published site.
const Gallery = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import('./features/characters/Gallery')).Gallery }))
  : undefined

export function App() {
  useAccountTheme()
  return (
    <CourseProvider>
      <Safely>
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/entrar" element={<AuthPage key="login" mode="login" />} />
          <Route path="/cadastrar" element={<AuthPage key="signup" mode="signup" />} />
          <Route path="/esqueci-a-senha" element={<ForgotPage />} />
          <Route path="/nova-senha" element={<ResetPage />} />
          <Route element={<RequireUser />}>
            <Route element={<WithMenu />}>
              <Route path="/baralhos/:id" element={<DeckPage />} />
              <Route path="/baralhos/:deck/fichas/:card" element={<EditCardPage />} />
              <Route path="/fichas/nova" element={<NewCardPage />} />
              <Route path="/treinar" element={<TrainPage />} />
              <Route path="/feed" element={<FeedPage />} />
              <Route path="/feed/:id" element={<PostPage />} />
              <Route path="/pessoa/:username" element={<PersonPage />} />
              <Route path="/moderacao" element={<ModerationPage />} />
              <Route path="/missoes" element={<QuestsPage />} />
              <Route path="/amigos" element={<FriendsPage />} />
              <Route path="/amigos/:id" element={<FriendsPage />} />
              <Route path="/perfil" element={<ProfilePage />} />
              <Route path="/progresso" element={<Navigate to="/perfil" replace />} />
              <Route path="/mais" element={<MorePage />} />
              <Route path="/cultura" element={<CulturePage />} />
              <Route path="/configuracoes" element={<SettingsPage />} />
            </Route>
            <Route path="/za-tebe" element={<LetterPage />} />
            <Route path="/historia/:episode" element={<EpisodePage />} />
            <Route path="/estudar" element={<StudyPage />} />
            <Route path="/estudar/:deck" element={<StudyPage />} />
            <Route path="/treinar/:deck" element={<PracticePage />} />
          </Route>
          {Gallery && <Route path="/personagens" element={<Suspense><Gallery /></Suspense>} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Safely>
    </CourseProvider>
  )
}

/** What breaks in a page becomes a message, instead of an empty screen. */
function Safely({ children }: { children: ReactNode }) {
  const t = useTexts()
  const { pathname } = useLocation()
  return (
    <ErrorBoundary
      resetKey={pathname}
      fallback={<Notice action={{ label: t.retry, onClick: () => window.location.reload() }}>{t.errors.internal}</Notice>}
    >
      {children}
    </ErrorBoundary>
  )
}

/** The same address presents the app to visitors and is home for who logged in. */
function Start() {
  const me = useMe()
  const t = useTexts()
  if (me.isPending) return <Notice>{t.loading}</Notice>
  if (me.data === undefined) {
    return <Notice action={{ label: t.retry, onClick: () => me.refetch() }}>{errorText(t, me.error)}</Notice>
  }
  if (me.data?.letter && !letterWasOpened()) return <Navigate to="/za-tebe" replace />
  if (!me.data) return <LandingPage />
  return (
    <WithMenu>
      <HomePage />
    </WithMenu>
  )
}
