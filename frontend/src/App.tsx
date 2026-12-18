import { Link, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from './components/RouteGuards'
import { Layout } from './components/Layout'
import { GoalDetailPage } from './pages/GoalDetailPage'
import { GoalsPage } from './pages/GoalsPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'

function NotFoundPage() {
  return (
    <div className="py-24 text-center">
      <p className="text-slate-600">Page introuvable.</p>
      <Link to="/" className="mt-3 inline-block text-indigo-600 hover:underline">
        Retour à l'accueil
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<GoalsPage />} />
          <Route path="goals/:id" element={<GoalDetailPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
