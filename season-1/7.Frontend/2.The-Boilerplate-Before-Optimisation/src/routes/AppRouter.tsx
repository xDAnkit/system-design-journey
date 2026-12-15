/**
 * Reads appRoutes and renders the match.
 * Guards stay unwrapped until an auth session exists.
 */
import { Navigate, Route, Routes, useNavigate } from 'react-router'
import { appRoutes } from './routes.config'

export function AppRouter() {
  const navigate = useNavigate()

  return (
    <Routes>
      {appRoutes.map((route) => {
        const Page = route.element

        return (
          <Route
            key={route.path}
            path={route.path}
            element={<Page onNavigate={navigate} />}
          />
        )
      })}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
