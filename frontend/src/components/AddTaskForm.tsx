import { useState } from 'react'
import type { FormEvent } from 'react'

interface Props {
  onAdd: (input: { title: string; dueDate: string | null }) => Promise<unknown>
}

export function AddTaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setPending(true)
    try {
      await onAdd({ title: trimmed, dueDate: dueDate || null })
      setTitle('')
      setDueDate('')
    } catch {
      // L'erreur est affichée par le parent ; on garde la saisie pour réessayer
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap gap-2">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nouvelle tâche…"
        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
      />
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        aria-label="Date d'échéance"
        className="rounded-lg border border-slate-300 px-3 py-2 text-slate-600 focus:ring-2 focus:ring-indigo-400 focus:outline-none"
      />
      <button
        disabled={pending || !title.trim()}
        className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        Ajouter
      </button>
    </form>
  )
}
