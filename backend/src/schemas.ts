import { z } from "zod";
import { goalStatuses, taskStatuses } from "./db/schema.js";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format attendu : AAAA-MM-JJ");
const title = z.string().trim().min(1, "Le titre est obligatoire").max(200);

export const idSchema = z.coerce.number().int().positive();

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(8, "8 caractères minimum").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(1, "Mot de passe obligatoire"),
});

export const createGoalSchema = z.object({
  title,
  description: z.string().max(5000).default(""),
  deadline: date.nullable().optional(),
});

export const updateGoalSchema = z
  .object({
    title,
    description: z.string().max(5000),
    deadline: date.nullable(),
    status: z.enum(goalStatuses),
  })
  .partial();

export const createTaskSchema = z.object({
  goalId: idSchema,
  title,
  notes: z.string().max(5000).default(""),
  dueDate: date.nullable().optional(),
});

export const updateTaskSchema = z
  .object({
    title,
    notes: z.string().max(5000),
    dueDate: date.nullable(),
    status: z.enum(taskStatuses),
    position: z.number().int().min(0),
  })
  .partial();

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
