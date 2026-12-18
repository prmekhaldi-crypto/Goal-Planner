import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { goals, tasks } from "../db/schema.js";
import { HttpError } from "../errors.js";
import type { CreateTaskInput, UpdateTaskInput } from "../schemas.js";
import { getOwnedGoal } from "./goals.js";

// Une tâche appartient à l'utilisateur via son objectif
export function getOwnedTask(userId: number, taskId: number) {
  const row = db
    .select({ task: tasks })
    .from(tasks)
    .innerJoin(goals, eq(tasks.goalId, goals.id))
    .where(and(eq(tasks.id, taskId), eq(goals.userId, userId)))
    .get();
  if (!row) throw new HttpError(404, "Tâche introuvable");
  return row.task;
}

export function createTask(userId: number, input: CreateTaskInput) {
  const goal = getOwnedGoal(userId, input.goalId);

  const last = db
    .select({ next: sql<number>`coalesce(max(${tasks.position}), -1) + 1` })
    .from(tasks)
    .where(eq(tasks.goalId, goal.id))
    .get();

  return db
    .insert(tasks)
    .values({
      goalId: goal.id,
      title: input.title,
      notes: input.notes,
      dueDate: input.dueDate ?? null,
      position: last?.next ?? 0,
    })
    .returning()
    .get();
}

export function updateTask(userId: number, taskId: number, input: UpdateTaskInput) {
  const task = getOwnedTask(userId, taskId);
  if (Object.keys(input).length === 0) return task;
  return db.update(tasks).set(input).where(eq(tasks.id, task.id)).returning().get();
}

export function deleteTask(userId: number, taskId: number) {
  const task = getOwnedTask(userId, taskId);
  db.delete(tasks).where(eq(tasks.id, task.id)).run();
}
