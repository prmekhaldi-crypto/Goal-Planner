import { Router } from "express";
import { asyncHandler } from "../errors.js";
import { currentUserId, requireAuth } from "../middleware/auth.js";
import { createGoalSchema, idSchema, updateGoalSchema } from "../schemas.js";
import * as goalsService from "../services/goals.js";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler((req, res) => {
    res.json(goalsService.listGoals(currentUserId(req)));
  }),
);

router.get(
  "/:id",
  asyncHandler((req, res) => {
    const id = idSchema.parse(req.params.id);
    res.json(goalsService.getGoalWithTasks(currentUserId(req), id));
  }),
);

router.post(
  "/",
  asyncHandler((req, res) => {
    const input = createGoalSchema.parse(req.body);
    res.status(201).json(goalsService.createGoal(currentUserId(req), input));
  }),
);

router.patch(
  "/:id",
  asyncHandler((req, res) => {
    const id = idSchema.parse(req.params.id);
    const input = updateGoalSchema.parse(req.body);
    res.json(goalsService.updateGoal(currentUserId(req), id, input));
  }),
);

router.delete(
  "/:id",
  asyncHandler((req, res) => {
    const id = idSchema.parse(req.params.id);
    goalsService.deleteGoal(currentUserId(req), id);
    res.status(204).end();
  }),
);

export default router;
