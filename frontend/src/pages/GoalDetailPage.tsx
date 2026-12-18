import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { ApiError } from '../api/client'
import { GOALS_KEY, goalKey } from '../api/keys'
import type { CreateTaskInput, GoalStatus, UpdateGoalInput, UpdateTaskInput } from '../api/types'
import { AddTaskForm } from '../components/AddTaskForm'
import { ErrorMessage } from '../components/ErrorMessage'
import { GoalEditForm } from '../components/GoalEditForm'
import { ProgressBar } from '../components/ProgressBar'
import { TaskItem } from '../components/TaskItem'
import { formatDate } from '../lib/dates'
import { GOAL_STATUSES, goalStatusLabels } from '../lib/labels'

function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-slate-600">Cet objectif n'existe pas ou a été supprimé.</p>
      <Link to="/" className="mt-3 inline-block text-indigo-600 hover:underline">
        ← Retour à mes objectifs
      </Link>
    </div>
  )
}

export function GoalDetailPage() {
  const { id: idParam } = useParams()
  const id = Number(idParam)
  const validId = Number.isInteger(id) && id > 0

  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)

  const goalQuery = useQuery({
    queryKey: goalKey(id),
    queryFn: () => api.getGoal(id),
    enabled: validId,
  })

  // Après chaque modification : recharger cet objectif et la liste (compteurs de progression)
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: goalKey(id) }),
      queryClient.invalidateQueries({ queryKey: GOALS_KEY }),
    ])

  const updateGoal = useMutation({
    mutationFn: (changes: UpdateGoalInput) => api.updateGoal(id, changes),
    onSuccess: refresh,
  })

  const deleteGoal = useMutation({
    mutationFn: () => api.deleteGoal(id),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: goalKey(id) })
      await queryClient.invalidateQueries({ queryKey: GOALS_KEY })
      navigate('/')
    },
  })

  const addTask = useMutation({
    mutationFn: (input: Omit<CreateTaskInput, 'goalId'>) => api.createTask({ goalId: id, ...input }),
    onSuccess: refresh,
  })

  const updateTask = useMutation({
    mutationFn: ({ taskId, changes }: { taskId: number; changes: UpdateTaskInput }) =>
      api.updateTask(taskId, changes),
    onSuccess: refresh,
  })

  const removeTask = useMutation({
    mutationFn: (taskId: number) => api.deleteTask(taskId),
    onSuccess: refresh,
  })

  if (!validId) return <NotFound />
  if (goalQuery.isPending) return <p className="py-16 text-center text-slate-500">Chargement…</p>
  if (goalQuery.error) {
    if (goalQuery.error instanceof ApiError && goalQuery.error.status === 404) return <NotFound />
    return <ErrorMessage error={goalQuery.error} />
  }

  const goal = goalQuery.data
  const doneCount = goal.tasks.filter((task) => task.status === 'done').length
  const mutationError =
    updateGoal.error ?? deleteGoal.error ?? addTask.error ?? updateTask.error ?? removeTask.error

  function handleDeleteGoal() {
    if (window.confirm(`Supprimer « ${goal.title} » et toutes ses tâches ?`)) {
      deleteGoal.mutate()
    }
  }

  return (
    <div>
      <Link to="/" className="text-sm text-indigo-600 hover:underline">
        ← Mes objectifs
      </Link>

      {editing ? (
        <GoalEditForm
          goal={goal}
          pending={updateGoal.isPending}
          onSave={(changes) => updateGoal.mutate(changes, { onSuccess: () => setEditing(false) })}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <header className="mt-3">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-bold">{goal.title}</h1>
            <div className="flex shrink-0 gap-3 text-sm">
              <button onClick={() => setEditing(true)} className="text-slate-500 hover:text-slate-900">
                Modifier
              </button>
              <button onClick={handleDeleteGoal} className="text-slate-400 hover:text-red-600">
                Supprimer
              </button>
            </div>
          </div>
          {goal.description && (
            <p className="mt-2 whitespace-pre-wrap text-slate-600">{goal.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <label className="flex items-center gap-2">
              Statut
              <select
                value={goal.status}
                onChange={(e) => updateGoal.mutate({ status: e.target.value as GoalStatus })}
                className="rounded border border-slate-200 bg-white px-2 py-1 text-slate-700"
              >
                {GOAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {goalStatusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            {goal.deadline && <span>Échéance : {formatDate(goal.deadline)}</span>}
          </div>
        </header>
      )}

      <div className="mt-6">
        <ProgressBar done={doneCount} total={goal.tasks.length} />
      </div>

      <ErrorMessage error={mutationError} />

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Tâches</h2>
        {goal.tasks.length === 0 ? (
          <p className="mt-3 text-slate-400">Aucune tâche pour l'instant.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {goal.tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdate={(changes) => updateTask.mutate({ taskId: task.id, changes })}
                onDelete={() => removeTask.mutate(task.id)}
              />
            ))}
          </ul>
        )}
        <AddTaskForm onAdd={(input) => addTask.mutateAsync(input)} />
      </section>
    </div>
  )
}
