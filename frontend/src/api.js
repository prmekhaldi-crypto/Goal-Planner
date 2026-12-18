async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Erreur réseau')
  return data
}

export const api = {
  listGoals: () => request('/goals'),
  getGoal: (id) => request(`/goals/${id}`),
  createGoal: (goal) => request('/goals', { method: 'POST', body: goal }),
  updateGoal: (id, changes) => request(`/goals/${id}`, { method: 'PATCH', body: changes }),
  deleteGoal: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
  createTask: (task) => request('/tasks', { method: 'POST', body: task }),
  updateTask: (id, changes) => request(`/tasks/${id}`, { method: 'PATCH', body: changes }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
}
