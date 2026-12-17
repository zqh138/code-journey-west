import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";

// 始终从 server 目录加载 .env，且覆盖系统里同名变量（避免 Windows 里残留旧 DEEPSEEK_API_KEY 导致改 .env 不生效）
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env"), override: true });
import cors from "cors";

import authRoutes from "./routes/auth.js";
import roadmapsRoutes from "./routes/roadmaps.js";
import nodesRoutes from "./routes/nodes.js";
import aiRoutes from "./routes/ai.js";
import usersRoutes from "./routes/users.js";
import questionsRoutes from "./routes/questions.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import projectsRoutes from "./routes/projects.js";
import postsRoutes from "./routes/posts.js";
import commentsRoutes from "./routes/comments.js";
import notificationsRoutes from "./routes/notifications.js";
import careersRoutes from "./routes/careers.js";
import competitionsRoutes from "./routes/competitions.js";
import pointsRoutes from "./routes/points.js";
import checkinRoutes from "./routes/checkin.js";
import searchRoutes from "./routes/search.js";
import reportsRoutes from "./routes/reports.js";
import snippetsRoutes from "./routes/snippets.js";
import wrongbookRoutes from "./routes/wrongbook.js";

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/roadmaps", roadmapsRoutes);
app.use("/api/nodes", nodesRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/careers", careersRoutes);
app.use("/api/competitions", competitionsRoutes);
app.use("/api/points", pointsRoutes);
app.use("/api/checkin", checkinRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/snippets", snippetsRoutes);
app.use("/api/wrongbook", wrongbookRoutes);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
});

