import { Router } from "express";
import type { Response } from "express";
import { config } from "../config.js";
import { asyncHandler } from "../errors.js";
import { currentUserId, requireAuth } from "../middleware/auth.js";
import { loginSchema, registerSchema } from "../schemas.js";
import * as authService from "../services/auth.js";

const router = Router();

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: config.NODE_ENV === "production",
};

function setSessionCookie(res: Response, userId: number) {
  res.cookie("token", authService.signToken(userId), {
    ...cookieBase,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { email, password } = registerSchema.parse(req.body);
    const user = await authService.register(email, password);
    setSessionCookie(res, user.id);
    res.status(201).json(user);
  }),
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const user = await authService.login(email, password);
    setSessionCookie(res, user.id);
    res.json(user);
  }),
);

router.post("/logout", (_req, res) => {
  res.clearCookie("token", cookieBase);
  res.status(204).end();
});

router.get(
  "/me",
  requireAuth,
  asyncHandler((req, res) => {
    res.json(authService.getUser(currentUserId(req)));
  }),
);

export default router;
