import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { Task, TaskStatus, UpdateTaskInput } from '../api/types'
import { formatDate, today } from '../lib/dates'
import { TASK_STATUSES, taskStatusLabels } from '../lib/labels'

interface Props {
  task: Task
  onUpdate: (changes: UpdateTaskInput) => void
  onDelete: () => void
}

export function TaskItem({ task, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const done = task.status === 'done'
  const overdue = task.dueDate !== null && !done && task.dueDate < today()

  function startEditing() {
    setDraft(task.title)
    setEditing(true)
  }

  function save(e: FormEvent) {
    e.preventDefault()
    const title = draft.trim()
    if (title && title !== task.title) onUpdate({ title })
    setEditing(false)
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') setEditing(false)
  }

  return (
    <li className="flex items-center gap-3 rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
      <input
        type="checkbox"
        checked={done}
        onChange={(e) => onUpdate({ status: e.target.checked ? 'done' : 'todo' })}
        aria-label={`Marquer « ${task.title} » comme terminée`}
        className="size-4 accent-indigo-600"
      />

      <div className="min-w-0 flex-1">
        {editing ? (
          <form onSubmit={save}>
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => setEditing(false)}
              className="w-full rounded border border-slate-300 px-2 py-1 text-sm focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </form>
        ) : (
          <button
            onClick={startEditing}
            title="Cliquer pour renommer"
            className={`block max-w-full truncate text-left ${done ? 'text-slate-400 line-through' : ''}`}
          >
            {task.title}
          </button>
        )}
        {task.dueDate && (
          <p className={`text-xs ${overdue ? 'font-medium text-red-600' : 'text-slate-500'}`}>
            {overdue ? 'En retard · ' : 'Pour le '}
            {formatDate(task.dueDate)}
          </p>
        )}
      </div>

      <select
        value={task.status}
        onChange={(e) => onUpdate({ status: e.target.value as TaskStatus })}
        aria-label="Statut de la tâche"
        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-xs text-slate-600"
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {taskStatusLabels[status]}
          </option>
        ))}
      </select>

      <button
        onClick={onDelete}
        aria-label={`Supprimer « ${task.title} »`}
        className="text-slate-400 hover:text-red-600"
      >
        ✕
      </button>
    </li>
  )
}
