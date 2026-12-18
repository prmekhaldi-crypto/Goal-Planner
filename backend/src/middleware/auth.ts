import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpError } from "../errors.js";

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new HttpError(401, "Non authentifié");

  let userId: number;
  try {
    const payload = jwt.verify(token, config.JWT_SECRET);
    userId = Number(typeof payload === "string" ? payload : payload.sub);
    if (!Number.isInteger(userId)) throw new Error("sub invalide");
  } catch {
    throw new HttpError(401, "Session invalide ou expirée");
  }

  req.userId = userId;
  next();
};

// À utiliser dans les routes protégées par requireAuth
export function currentUserId(req: Request): number {
  if (req.userId === undefined) throw new HttpError(401, "Non authentifié");
  return req.userId;
}
