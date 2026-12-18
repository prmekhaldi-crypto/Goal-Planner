import { useEffect, useState } from 'react'
import { api } from './api'

function ProgressBar({ done, total }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  return (
    <div>
      <div className="h-2 w-full rounded-full bg-slate-200">
        <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {done}/{total} tâches ({pct}%)
      </p>
    </div>
  )
}

export default function App() {
  const [goals, setGoals] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      setGoals(await api.listGoals())
    } catch (e) {
      setError(e.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    try {
      await api.createGoal({ title })
      setTitle('')
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  async function handleDelete(id) {
    await api.deleteGoal(id)
    load()
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Goal Planner</h1>
      <p className="mt-1 text-slate-600">Tes objectifs, découpés en tâches par ton agent IA.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nouvel objectif…"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
          Ajouter
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <ul className="mt-6 space-y-3">
        {goals.map((g) => (
          <li key={g.id} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">{g.title}</h2>
                {g.deadline && <p className="text-xs text-slate-500">Échéance : {g.deadline}</p>}
              </div>
              <button
                onClick={() => handleDelete(g.id)}
                className="text-sm text-slate-400 hover:text-red-600"
              >
                Supprimer
              </button>
            </div>
            <div className="mt-3">
              <ProgressBar done={g.done_count} total={g.task_count} />
            </div>
          </li>
        ))}
        {goals.length === 0 && (
          <li className="text-center text-slate-400">Aucun objectif pour l'instant.</li>
        )}
      </ul>
    </main>
  )
}
