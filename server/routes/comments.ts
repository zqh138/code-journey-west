import { Router } from "express";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

router.post("/:id/like", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const comment = await prisma.comment.findUnique({ where: { id }, select: { id: true } });
  if (!comment) return res.status(404).json({ message: "Comment not found" });

  const old = await prisma.commentLike.findUnique({ where: { userId_commentId: { userId, commentId: id } } });
  if (old) {
    await prisma.commentLike.delete({ where: { userId_commentId: { userId, commentId: id } } });
  } else {
    await prisma.commentLike.create({ data: { userId, commentId: id } });
  }
  const likeCount = await prisma.commentLike.count({ where: { commentId: id } });
  res.json({ liked: !old, likeCount });
});

router.delete("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const c = await prisma.comment.findUnique({ where: { id }, select: { id: true, userId: true } });
  if (!c) return res.status(404).json({ message: "Comment not found" });
  if (c.userId !== userId) return res.status(403).json({ message: "Only author can delete comment" });
  await prisma.comment.delete({ where: { id } });
  res.status(204).send();
});

export default router;

