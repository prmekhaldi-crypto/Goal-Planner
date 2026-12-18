import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { HttpError } from "../errors.js";

const publicColumns = { id: users.id, email: users.email, createdAt: users.createdAt };

export async function register(email: string, password: string) {
  const existing = db.select({ id: users.id }).from(users).where(eq(users.email, email)).get();
  if (existing) throw new HttpError(409, "Cet email est déjà utilisé");

  const passwordHash = await bcrypt.hash(password, 12);
  return db.insert(users).values({ email, passwordHash }).returning(publicColumns).get();
}

export async function login(email: string, password: string) {
  const user = db.select().from(users).where(eq(users.email, email)).get();
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !valid) throw new HttpError(401, "Email ou mot de passe incorrect");
  return { id: user.id, email: user.email, createdAt: user.createdAt };
}

export function getUser(userId: number) {
  const user = db.select(publicColumns).from(users).where(eq(users.id, userId)).get();
  if (!user) throw new HttpError(401, "Utilisateur introuvable");
  return user;
}

export function signToken(userId: number) {
  return jwt.sign({}, config.JWT_SECRET, { subject: String(userId), expiresIn: "7d" });
}
