import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

interface FromState {
  from?: { pathname: string }
}

function FullPageMessage({ children }: { children: string }) {
  return <p className="py-20 text-center text-slate-500">{children}</p>
}

// Pages réservées aux utilisateurs connectés
export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageMessage>Chargement…</FullPageMessage>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

// Pages de connexion / inscription : inutiles si on est déjà connecté
export function GuestRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <FullPageMessage>Chargement…</FullPageMessage>
  if (user) {
    const from = (location.state as FromState | null)?.from?.pathname ?? '/'
    return <Navigate to={from} replace />
  }
  return <Outlet />
}
