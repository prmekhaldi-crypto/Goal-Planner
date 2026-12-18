import { request } from './client'
import type {
  CreateGoalInput,
  CreateTaskInput,
  Goal,
  GoalSummary,
  GoalWithTasks,
  Task,
  UpdateGoalInput,
  UpdateTaskInput,
  User,
} from './types'

export const api = {
  me: () => request<User>('/auth/me'),
  register: (email: string, password: string) =>
    request<User>('/auth/register', { method: 'POST', body: { email, password } }),
  login: (email: string, password: string) =>
    request<User>('/auth/login', { method: 'POST', body: { email, password } }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  listGoals: () => request<GoalSummary[]>('/goals'),
  getGoal: (id: number) => request<GoalWithTasks>(`/goals/${id}`),
  createGoal: (input: CreateGoalInput) => request<Goal>('/goals', { method: 'POST', body: input }),
  updateGoal: (id: number, changes: UpdateGoalInput) =>
    request<Goal>(`/goals/${id}`, { method: 'PATCH', body: changes }),
  deleteGoal: (id: number) => request<void>(`/goals/${id}`, { method: 'DELETE' }),

  createTask: (input: CreateTaskInput) => request<Task>('/tasks', { method: 'POST', body: input }),
  updateTask: (id: number, changes: UpdateTaskInput) =>
    request<Task>(`/tasks/${id}`, { method: 'PATCH', body: changes }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
}
