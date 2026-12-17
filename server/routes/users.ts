import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

const ProfileSchema = z.object({
  name: z.string().trim().min(1),
  bio: z.string().max(100).optional().nullable()
});

router.put("/profile", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const parsed = ProfileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { name: parsed.data.name, bio: parsed.data.bio ?? "" },
    select: { id: true, email: true, name: true, bio: true, createdAt: true, aiUsage: true }
  });
  res.json(updated);
});

const PasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6)
});

router.put("/password", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const parsed = PasswordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ message: "User not found" });

  const ok = await bcrypt.compare(parsed.data.currentPassword, user.password);
  if (!ok) return res.status(401).json({ message: "Current password incorrect" });

  const hashed = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  res.json({ ok: true });
});

router.delete("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  await prisma.user.delete({ where: { id: userId } });
  res.status(204).send();
});

router.get("/me/stats", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      totalSolved: true,
      easySolved: true,
      mediumSolved: true,
      hardSolved: true,
      practicePoints: true,
      dailyStreak: true,
      createdAt: true
    }
  });
  if (!user) return res.status(404).json({ message: "User not found" });

  const submissionsCount = await prisma.submission.count({ where: { userId } });
  const rankAhead = await prisma.user.count({
    where: {
      OR: [
        { totalSolved: { gt: user.totalSolved } },
        { totalSolved: user.totalSolved, createdAt: { lt: user.createdAt } },
        { totalSolved: user.totalSolved, createdAt: user.createdAt, id: { lt: user.id } }
      ]
    }
  });

  return res.json({
    totalSolved: user.totalSolved,
    easySolved: user.easySolved,
    mediumSolved: user.mediumSolved,
    hardSolved: user.hardSolved,
    practicePoints: user.practicePoints,
    dailyStreak: user.dailyStreak,
    submissionsCount,
    rank: rankAhead + 1
  });
});

export default router;

