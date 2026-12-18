import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { ErrorMessage } from './ErrorMessage'

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [pending, setPending] = useState(false)
  const isLogin = mode === 'login'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setPending(true)
    try {
      // En cas de succès, GuestRoute redirige automatiquement
      await (isLogin ? login(email, password) : register(email, password))
    } catch (err) {
      setError(err)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <h1 className="text-center text-3xl font-bold text-indigo-600">Goal Planner</h1>
      <p className="mt-1 text-center text-slate-600">
        {isLogin ? 'Content de te revoir.' : 'Crée ton compte pour commencer.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          />
        </label>
        <label className="block text-sm font-medium">
          Mot de passe
          <input
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal focus:ring-2 focus:ring-indigo-400 focus:outline-none"
          />
          {!isLogin && <span className="mt-1 block text-xs font-normal text-slate-500">8 caractères minimum</span>}
        </label>

        <ErrorMessage error={error} />

        <button
          disabled={pending}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {pending ? 'Patiente…' : isLogin ? 'Se connecter' : 'Créer mon compte'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        {isLogin ? (
          <>
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-medium text-indigo-600 hover:underline">
              Inscris-toi
            </Link>
          </>
        ) : (
          <>
            Déjà inscrit ?{' '}
            <Link to="/login" className="font-medium text-indigo-600 hover:underline">
              Connecte-toi
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
