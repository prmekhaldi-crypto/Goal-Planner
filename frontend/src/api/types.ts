export type GoalStatus = 'active' | 'done' | 'archived'
export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface User {
  id: number
  email: string
  createdAt: string
}

export interface Task {
  id: number
  goalId: number
  title: string
  notes: string
  dueDate: string | null
  status: TaskStatus
  position: number
  createdAt: string
}

export interface Goal {
  id: number
  userId: number
  title: string
  description: string
  deadline: string | null
  status: GoalStatus
  createdAt: string
}

// Renvoyé par GET /goals (avec les compteurs de tâches)
export interface GoalSummary extends Omit<Goal, 'userId'> {
  taskCount: number
  doneCount: number
}

export interface GoalWithTasks extends Goal {
  tasks: Task[]
}

export interface CreateGoalInput {
  title: string
  description?: string
  deadline?: string | null
}

export type UpdateGoalInput = Partial<Pick<Goal, 'title' | 'description' | 'deadline' | 'status'>>

export interface CreateTaskInput {
  goalId: number
  title: string
  notes?: string
  dueDate?: string | null
}

export type UpdateTaskInput = Partial<
  Pick<Task, 'title' | 'notes' | 'dueDate' | 'status' | 'position'>
>
