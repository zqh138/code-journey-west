import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

function computeBadge(totalPoints: number): string {
  if (totalPoints >= 3000) return "diamond";
  if (totalPoints >= 1000) return "platinum";
  if (totalPoints >= 500) return "gold";
  if (totalPoints >= 200) return "silver";
  return "bronze";
}

const BADGE_THRESHOLDS: Record<string, number> = {
  bronze: 0,
  silver: 200,
  gold: 500,
  platinum: 1000,
  diamond: 3000,
};

const BADGE_ORDER = ["bronze", "silver", "gold", "platinum", "diamond"];

async function checkSpecialAchievements(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const checks: { type: string; condition: () => Promise<boolean>; label: string }[] = [
    {
      type: "first_quiz",
      condition: async () => user.totalSolved >= 1,
      label: "🎯 刷题新手",
    },
    {
      type: "quiz_50",
      condition: async () => user.totalSolved >= 50,
      label: "🔥 刷题达人",
    },
    {
      type: "first_project",
      condition: async () => {
        const count = await prisma.userProject.count({ where: { userId, status: "done" } });
        return count >= 1;
      },
      label: "🚀 项目先锋",
    },
    {
      type: "checkin_30",
      condition: async () => user.currentStreak >= 30,
      label: "📅 坚持不懈",
    },
    {
      type: "all_rounder",
      condition: async () => {
        const doneNodes = await prisma.node.count({
          where: { status: "done", roadmap: { userId } },
        });
        const projectsDone = await prisma.userProject.count({ where: { userId, status: "done" } });
        return doneNodes >= 10 && user.totalSolved >= 10 && projectsDone >= 10;
      },
      label: "🌟 全能学者",
    },
  ];

  for (const c of checks) {
    const met = await c.condition();
    if (!met) continue;
    const exists = await prisma.achievement.findFirst({ where: { userId, type: c.type } });
    if (exists) continue;
    await prisma.achievement.create({
      data: { userId, type: c.type, points: 0, label: c.label },
    });
  }
}

async function addPoints(userId: string, type: string, points: number, label?: string) {
  const achievement = await prisma.achievement.create({
    data: { userId, type, points, label },
  });

  const user = await prisma.user.update({
    where: { id: userId },
    data: { totalPoints: { increment: points } },
  });

  const newBadge = computeBadge(user.totalPoints);
  if (newBadge !== user.badge) {
    await prisma.user.update({ where: { id: userId }, data: { badge: newBadge } });
  }

  await checkSpecialAchievements(userId);

  return {
    totalPoints: user.totalPoints,
    badge: newBadge !== user.badge ? newBadge : user.badge,
    achievement,
  };
}

const AddPointsSchema = z.object({
  type: z.string().min(1),
  points: z.number().int().min(0).optional(),
  label: z.string().optional(),
});

router.post("/add", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const parsed = AddPointsSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

    const { type, points = 10, label } = parsed.data;
    const result = await addPoints(userId, type, points, label);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/history", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const achievements = await prisma.achievement.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json({ items: achievements });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/leaderboard", async (_req: AuthedRequest, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { totalPoints: "desc" },
      take: 20,
      select: { id: true, name: true, email: true, totalPoints: true, badge: true },
    });
    const ranked = users.map((u, i) => ({ rank: i + 1, ...u }));
    res.json({ items: ranked });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/badges", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const specialTypes = ["first_quiz", "quiz_50", "first_project", "checkin_30", "all_rounder"];
    const badges = await prisma.achievement.findMany({
      where: { userId, type: { in: specialTypes } },
      select: { id: true, type: true, label: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    });
    res.json({ items: badges });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/me", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalPoints: true, badge: true },
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    const currentIdx = BADGE_ORDER.indexOf(user.badge);
    const nextBadge = currentIdx < BADGE_ORDER.length - 1 ? BADGE_ORDER[currentIdx + 1] : null;
    const nextThreshold = nextBadge ? BADGE_THRESHOLDS[nextBadge] : null;
    const pointsToNext = nextThreshold !== null ? nextThreshold - user.totalPoints : 0;

    const currentThreshold = BADGE_THRESHOLDS[user.badge] ?? 0;
    const range = nextThreshold != null ? nextThreshold - currentThreshold : 1;
    const progress = nextThreshold != null ? Math.min(100, Math.round(((user.totalPoints - currentThreshold) / range) * 100)) : 100;

    res.json({
      totalPoints: user.totalPoints,
      badge: user.badge,
      nextBadge,
      nextThreshold: nextThreshold ?? user.totalPoints,
      progress,
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

export { addPoints, computeBadge };
export default router;
