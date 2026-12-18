import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Goal, UpdateGoalInput } from '../api/types'

interface Props {
  goal: Goal
  pending: boolean
  onSave: (changes: UpdateGoalInput) => void
  onCancel: () => void
}

export function GoalEditForm({ goal, pending, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(goal.title)
  const [description, setDescription] = useState(goal.description)
  const [deadline, setDeadline] = useState(goal.deadline ?? '')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({ title: title.trim(), description, deadline: deadline || null })
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 rounded-xl bg-white p-4 ring-1 ring-slate-200">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Titre"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-lg font-semibold focus:ring-2 focus:ring-indigo-400 focus:outline-none"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-label="Description"
        placeholder="Description (optionnelle)"
        rows={3}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
      />
      <label className="flex items-center gap-2 text-sm text-slate-600">
        Échéance
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
        />
      </label>
      <div className="flex gap-2">
        <button
          disabled={pending || !title.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Enregistrer
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Annuler
        </button>
      </div>
    </form>
  )
}
