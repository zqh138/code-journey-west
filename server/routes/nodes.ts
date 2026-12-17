import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";
import { addPoints } from "./points.js";

const router = Router();
router.use(authMiddleware);

const PatchNodeStatusSchema = z.object({
  status: z.enum(["pending", "in_progress", "done"])
});

router.patch("/:id/status", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = PatchNodeStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const node = await prisma.node.findUnique({ where: { id }, include: { roadmap: true } });
  if (!node || node.roadmap.userId !== userId) return res.status(404).json({ message: "Not found" });

  const wasDone = node.status === "done";
  const updated = await prisma.node.update({ where: { id }, data: { status: parsed.data.status } });

  if (parsed.data.status === "done" && !wasDone) {
    await addPoints(userId, "node_complete", 10, "完成学习节点").catch(() => {});
  }

  res.json(updated);
});

export default router;

