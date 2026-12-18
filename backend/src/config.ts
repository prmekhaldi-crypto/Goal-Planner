import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  DB_PATH: z.string().default("./planner.db"),
  FRONTEND_URL: z.string().default("http://localhost:5173"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET doit faire au moins 16 caractères"),
  NODE_ENV: z.string().default("development"),
  // Utilisée plus tard par l'agent IA
  ANTHROPIC_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Configuration invalide :");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = parsed.data;
