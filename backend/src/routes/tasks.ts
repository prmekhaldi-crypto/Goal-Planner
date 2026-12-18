import { Router } from "express";
import { asyncHandler } from "../errors.js";
import { currentUserId, requireAuth } from "../middleware/auth.js";
import { createTaskSchema, idSchema, updateTaskSchema } from "../schemas.js";
import * as tasksService from "../services/tasks.js";

const router = Router();
router.use(requireAuth);

router.post(
  "/",
  asyncHandler((req, res) => {
    const input = createTaskSchema.parse(req.body);
    res.status(201).json(tasksService.createTask(currentUserId(req), input));
  }),
);

router.patch(
  "/:id",
  asyncHandler((req, res) => {
    const id = idSchema.parse(req.params.id);
    const input = updateTaskSchema.parse(req.body);
    res.json(tasksService.updateTask(currentUserId(req), id, input));
  }),
);

router.delete(
  "/:id",
  asyncHandler((req, res) => {
    const id = idSchema.parse(req.params.id);
    tasksService.deleteTask(currentUserId(req), id);
    res.status(204).end();
  }),
);

export default router;
