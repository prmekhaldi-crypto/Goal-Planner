import type { GoalStatus, TaskStatus } from '../api/types'

export const goalStatusLabels: Record<GoalStatus, string> = {
  active: 'Actif',
  done: 'Atteint',
  archived: 'Archivé',
}

export const taskStatusLabels: Record<TaskStatus, string> = {
  todo: 'À faire',
  in_progress: 'En cours',
  done: 'Terminée',
}

export const GOAL_STATUSES: GoalStatus[] = ['active', 'done', 'archived']
export const TASK_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done']
