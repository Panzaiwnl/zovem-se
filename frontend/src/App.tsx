import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireUser } from './features/auth/RequireUser'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'

export function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<AuthPage key="login" mode="login" />} />
      <Route path="/cadastrar" element={<AuthPage key="signup" mode="signup" />} />
      <Route element={<RequireUser />}>
        <Route path="/" element={<HomePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
