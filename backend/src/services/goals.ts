import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { goals, tasks } from "../db/schema.js";
import { HttpError } from "../errors.js";
import type { CreateGoalInput, UpdateGoalInput } from "../schemas.js";

// Renvoie l'objectif s'il appartient à l'utilisateur, sinon 404
export function getOwnedGoal(userId: number, goalId: number) {
  const goal = db
    .select()
    .from(goals)
    .where(and(eq(goals.id, goalId), eq(goals.userId, userId)))
    .get();
  if (!goal) throw new HttpError(404, "Objectif introuvable");
  return goal;
}

export function listGoals(userId: number) {
  return db
    .select({
      id: goals.id,
      title: goals.title,
      description: goals.description,
      deadline: goals.deadline,
      status: goals.status,
      createdAt: goals.createdAt,
      // Colonnes écrites en clair : drizzle rend `goals.id` sans préfixe dans une requête à une
      // seule table, ce qui ferait comparer goal_id à l'id de la tâche dans la sous-requête.
      taskCount: sql<number>`(select count(*) from tasks t where t.goal_id = goals.id)`,
      doneCount: sql<number>`(select count(*) from tasks t where t.goal_id = goals.id and t.status = 'done')`,
    })
    .from(goals)
    .where(eq(goals.userId, userId))
    .orderBy(desc(goals.createdAt), desc(goals.id))
    .all();
}

export function getGoalWithTasks(userId: number, goalId: number) {
  const goal = getOwnedGoal(userId, goalId);
  const goalTasks = db
    .select()
    .from(tasks)
    .where(eq(tasks.goalId, goal.id))
    .orderBy(tasks.position, tasks.id)
    .all();
  return { ...goal, tasks: goalTasks };
}

export function createGoal(userId: number, input: CreateGoalInput) {
  return db
    .insert(goals)
    .values({
      userId,
      title: input.title,
      description: input.description,
      deadline: input.deadline ?? null,
    })
    .returning()
    .get();
}

export function updateGoal(userId: number, goalId: number, input: UpdateGoalInput) {
  const goal = getOwnedGoal(userId, goalId);
  if (Object.keys(input).length === 0) return goal;
  return db.update(goals).set(input).where(eq(goals.id, goal.id)).returning().get();
}

export function deleteGoal(userId: number, goalId: number) {
  const goal = getOwnedGoal(userId, goalId);
  db.delete(goals).where(eq(goals.id, goal.id)).run();
}
