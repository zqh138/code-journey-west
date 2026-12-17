import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";
import { addPoints } from "./points.js";

const router = Router();
router.use(authMiddleware);

function calendarDayUtc(): string {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function prevDay(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - 1);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

router.post("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const today = calendarDayUtc();

    const existing = await prisma.checkIn.findUnique({
      where: { userId_date: { userId, date: today } },
    });
    if (existing) return res.json({ already: true, checkin: existing });

    const yesterday = prevDay(today);
    const yesterdayCheckin = await prisma.checkIn.findUnique({
      where: { userId_date: { userId, date: yesterday } },
    });
    const streak = yesterdayCheckin ? yesterdayCheckin.streak + 1 : 1;

    const checkin = await prisma.checkIn.create({
      data: { userId, date: today, points: 5, streak },
    });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    await prisma.user.update({
      where: { id: userId },
      data: {
        currentStreak: streak,
        longestStreak: Math.max(user?.longestStreak ?? 0, streak),
      },
    });

    await addPoints(userId, "checkin", 5, "每日打卡");

    if (streak === 7) await addPoints(userId, "streak_7", 30, "连续打卡7天");
    if (streak === 30) await addPoints(userId, "streak_30", 100, "连续打卡30天");
    if (streak === 100) await addPoints(userId, "streak_100", 200, "连续打卡100天");

    const updated = await prisma.user.findUnique({
      where: { id: userId },
      select: { totalPoints: true, badge: true },
    });

    res.json({
      checkin,
      streak,
      totalPoints: updated?.totalPoints ?? 0,
      badge: updated?.badge ?? "bronze",
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/status", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const today = calendarDayUtc();

    const todayCheckin = await prisma.checkIn.findUnique({
      where: { userId_date: { userId, date: today } },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { currentStreak: true, longestStreak: true, totalPoints: true, badge: true },
    });

    res.json({
      checkedIn: !!todayCheckin,
      currentStreak: user?.currentStreak ?? 0,
      longestStreak: user?.longestStreak ?? 0,
      totalPoints: user?.totalPoints ?? 0,
      badge: user?.badge ?? "bronze",
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/history", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const parsed = z
      .object({ year: z.coerce.number().int().min(2000).max(2100).optional() })
      .safeParse(req.query);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

    const year = parsed.data.year ?? new Date().getUTCFullYear();
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    const records = await prisma.checkIn.findMany({
      where: {
        userId,
        date: { gte: startDate, lte: endDate },
      },
      orderBy: { date: "asc" },
      select: { date: true, points: true, streak: true },
    });

    res.json({ items: records });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

export default router;
