import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

router.get("/", async (req: AuthedRequest, res) => {
  const parsed = z
    .object({
      limit: z.coerce.number().int().min(1).max(100).optional()
    })
    .safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

  const limit = parsed.data.limit ?? 20;
  const rows = await prisma.user.findMany({
    orderBy: [{ totalSolved: "desc" }, { createdAt: "asc" }],
    take: limit,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      totalSolved: true,
      easySolved: true,
      mediumSolved: true,
      hardSolved: true,
      practicePoints: true
    }
  });

  res.json({
    items: rows.map((u, idx) => ({
      rank: idx + 1,
      ...u
    }))
  });
});

router.get("/me", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const me = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, totalSolved: true, easySolved: true, mediumSolved: true, hardSolved: true, createdAt: true }
  });
  if (!me) return res.status(404).json({ message: "User not found" });

  const ahead = await prisma.user.count({
    where: {
      OR: [
        { totalSolved: { gt: me.totalSolved } },
        { totalSolved: me.totalSolved, createdAt: { lt: me.createdAt } },
        { totalSolved: me.totalSolved, createdAt: me.createdAt, id: { lt: me.id } }
      ]
    }
  });

  res.json({ rank: ahead + 1, ...me });
});

export default router;

