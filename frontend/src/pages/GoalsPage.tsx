import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { GOALS_KEY } from '../api/keys'
import type { GoalSummary } from '../api/types'
import { ErrorMessage } from '../components/ErrorMessage'
import { ProgressBar } from '../components/ProgressBar'
import { formatDate } from '../lib/dates'
import { goalStatusLabels } from '../lib/labels'

export function GoalsPage() {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState('')
  const [showArchived, setShowArchived] = useState(false)

  const goalsQuery = useQuery({ queryKey: GOALS_KEY, queryFn: api.listGoals })

  const createGoal = useMutation({
    mutationFn: api.createGoal,
    onSuccess: async () => {
      setTitle('')
      setDeadline('')
      await queryClient.invalidateQueries({ queryKey: GOALS_KEY })
    },
  })

  const deleteGoal = useMutation({
    mutationFn: api.deleteGoal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GOALS_KEY }),
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    createGoal.mutate({ title: trimmed, deadline: deadline || null })
  }

  function handleDelete(goal: GoalSummary) {
    if (window.confirm(`Supprimer « ${goal.title} » et toutes ses tâches ?`)) {
      deleteGoal.mutate(goal.id)
    }
  }

  const goals = goalsQuery.data
  const archivedCount = goals?.filter((goal) => goal.status === 'archived').length ?? 0
  const visibleGoals = goals?.filter((goal) => showArchived || goal.status !== 'archived')

  return (
    <div>
      <h1 className="text-2xl font-bold">Mes objectifs</h1>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-wrap gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nouvel objectif…"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
        />
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          aria-label="Échéance"
          className="rounded-lg border border-slate-300 px-3 py-2 text-slate-600 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
        />
        <button
          disabled={createGoal.isPending || !title.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Ajouter
        </button>
      </form>

      <ErrorMessage error={createGoal.error ?? deleteGoal.error ?? goalsQuery.error} />

      {archivedCount > 0 && (
        <button
          onClick={() => setShowArchived((value) => !value)}
          className="mt-4 text-sm text-slate-500 hover:text-slate-900"
        >
          {showArchived ? 'Masquer les archivés' : `Afficher les archivés (${archivedCount})`}
        </button>
      )}

      {goalsQuery.isPending && <p className="mt-8 text-center text-slate-500">Chargement…</p>}

      {goals && goals.length === 0 && (
        <p className="mt-8 text-center text-slate-400">
          Aucun objectif pour l'instant. Ajoute le premier ci-dessus.
        </p>
      )}

      {goals && goals.length > 0 && visibleGoals?.length === 0 && (
        <p className="mt-8 text-center text-slate-400">
          Aucun objectif en cours : tous tes objectifs sont archivés.
        </p>
      )}

      {visibleGoals && visibleGoals.length > 0 && (
        <ul className="mt-6 space-y-3">
          {visibleGoals.map((goal) => (
            <li
              key={goal.id}
              className={`rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 ${
                goal.status === 'archived' ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link
                    to={`/goals/${goal.id}`}
                    className="block truncate font-semibold hover:text-indigo-600"
                  >
                    {goal.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {goal.status !== 'active' && `${goalStatusLabels[goal.status]} · `}
                    {goal.deadline ? `Échéance : ${formatDate(goal.deadline)}` : 'Sans échéance'}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(goal)}
                  className="shrink-0 text-sm text-slate-400 hover:text-red-600"
                >
                  Supprimer
                </button>
              </div>
              <div className="mt-3">
                <ProgressBar done={goal.doneCount} total={goal.taskCount} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
