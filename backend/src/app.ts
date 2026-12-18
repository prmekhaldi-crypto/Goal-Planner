import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error.js";
import authRouter from "./routes/auth.js";
import goalsRouter from "./routes/goals.js";
import tasksRouter from "./routes/tasks.js";

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: config.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/tasks", tasksRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Route introuvable" });
});
app.use(errorHandler);
