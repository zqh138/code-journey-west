import { Router } from "express";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

router.post("/generate", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const weekStart = getWeekStart(now);
    const weekEnd = addDays(weekStart, 6);

    const weekStartDate = new Date(weekStart + "T00:00:00Z");
    const weekEndDate = new Date(weekEnd + "T23:59:59.999Z");

    const [nodesCompleted, quizCorrect, projectsDone, checkInDays, pointsAgg] = await Promise.all([
      prisma.node.count({
        where: { status: "done", roadmap: { userId } },
      }),

      prisma.submission.count({
        where: {
          userId,
          isCorrect: true,
          createdAt: { gte: weekStartDate, lte: weekEndDate },
        },
      }),

      prisma.userProject.count({
        where: { userId, status: "done" },
      }),

      prisma.checkIn.count({
        where: {
          userId,
          date: { gte: weekStart, lte: weekEnd },
        },
      }),

      prisma.achievement.aggregate({
        where: {
          userId,
          createdAt: { gte: weekStartDate, lte: weekEndDate },
        },
        _sum: { points: true },
      }),
    ]);

    const pointsEarned = pointsAgg._sum.points ?? 0;

    const highlights: string[] = [];
    if (quizCorrect > 0) highlights.push(`本周正确解答 ${quizCorrect} 道题目`);
    if (checkInDays >= 7) highlights.push("本周全勤打卡！");
    else if (checkInDays > 0) highlights.push(`本周打卡 ${checkInDays} 天`);
    if (nodesCompleted > 0) highlights.push(`已完成 ${nodesCompleted} 个学习节点`);
    if (projectsDone > 0) highlights.push(`已完成 ${projectsDone} 个项目`);
    if (pointsEarned > 0) highlights.push(`本周获得 ${pointsEarned} 积分`);

    const report = await prisma.weeklyReport.upsert({
      where: { userId_weekStart: { userId, weekStart } },
      create: {
        userId,
        weekStart,
        nodesCompleted,
        quizCorrect,
        projectsDone,
        checkInDays,
        pointsEarned,
        highlights: JSON.stringify(highlights),
      },
      update: {
        nodesCompleted,
        quizCorrect,
        projectsDone,
        checkInDays,
        pointsEarned,
        highlights: JSON.stringify(highlights),
      },
    });

    res.json({
      ...report,
      highlights: JSON.parse(report.highlights),
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const reports = await prisma.weeklyReport.findMany({
      where: { userId },
      orderBy: { weekStart: "desc" },
      take: 20,
    });
    res.json({
      items: reports.map((r) => ({
        ...r,
        highlights: (() => {
          try { return JSON.parse(r.highlights); } catch { return []; }
        })(),
      }))
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/current", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const now = new Date();
    const currentWeekStart = getWeekStart(now);
    const lastWeekStart = addDays(currentWeekStart, -7);

    const [current, lastWeek] = await Promise.all([
      prisma.weeklyReport.findUnique({
        where: { userId_weekStart: { userId, weekStart: currentWeekStart } },
      }),
      prisma.weeklyReport.findUnique({
        where: { userId_weekStart: { userId, weekStart: lastWeekStart } },
      }),
    ]);

    const parse = (r: any) =>
      r
        ? {
            ...r,
            highlights: (() => {
              try { return JSON.parse(r.highlights); } catch { return []; }
            })(),
          }
        : null;

    res.json({
      current: parse(current),
      previous: parse(lastWeek),
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

export default router;
