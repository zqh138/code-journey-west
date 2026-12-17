import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

const EBBINGHAUS_INTERVALS = [1, 3, 7, 15, 30];

function getNextReviewDate(reviewCount: number): Date {
  const idx = Math.min(reviewCount, EBBINGHAUS_INTERVALS.length - 1);
  const d = new Date();
  d.setDate(d.getDate() + EBBINGHAUS_INTERVALS[idx]);
  return d;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

router.get("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const parsed = z
      .object({
        language: z.string().min(1).optional(),
        difficulty: z.string().min(1).optional(),
        status: z.enum(["due_today", "future", "mastered"]).optional(),
      })
      .safeParse(req.query);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

    const { language, difficulty, status } = parsed.data;

    const where: any = {
      userId,
      isInWrongBook: true,
      isCorrect: false,
    };
    if (language) where.question = { ...where.question, language };
    if (difficulty) where.question = { ...where.question, difficulty };

    const submissions = await prisma.submission.findMany({
      where,
      include: { question: { select: { id: true, title: true, language: true, difficulty: true } } },
      orderBy: { createdAt: "desc" },
    });

    const today = startOfDay(new Date());

    const items = await Promise.all(
      submissions.map(async (s) => {
        const wrongCount = await prisma.submission.count({
          where: { userId, questionId: s.questionId, isCorrect: false },
        });

        let itemStatus: "due_today" | "future" | "mastered";
        if (s.reviewCount >= 3) {
          itemStatus = "mastered";
        } else if (!s.nextReviewDate || s.nextReviewDate <= today) {
          itemStatus = "due_today";
        } else {
          itemStatus = "future";
        }

        return {
          submissionId: s.id,
          questionId: s.questionId,
          title: s.question.title,
          language: s.question.language,
          difficulty: s.question.difficulty,
          wrongCount,
          reviewCount: s.reviewCount,
          nextReviewDate: s.nextReviewDate,
          status: itemStatus,
        };
      })
    );

    const filtered = status ? items.filter((i) => i.status === status) : items;

    const total = items.length;
    const dueToday = items.filter((i) => i.status === "due_today").length;
    const mastered = items.filter((i) => i.status === "mastered").length;

    res.json({
      items: filtered,
      stats: { total, dueToday, mastered },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

const ReviewSchema = z.object({
  isCorrect: z.boolean(),
});

router.post("/:submissionId/review", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const { submissionId } = req.params;
    const parsed = ReviewSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

    const submission = await prisma.submission.findUnique({ where: { id: submissionId } });
    if (!submission) return res.status(404).json({ message: "Submission not found" });
    if (submission.userId !== userId) return res.status(403).json({ message: "Not your submission" });

    const now = new Date();
    const { isCorrect } = parsed.data;

    if (isCorrect) {
      const newReviewCount = submission.reviewCount + 1;
      const isMastered = newReviewCount >= 3;

      const updated = await prisma.submission.update({
        where: { id: submissionId },
        data: {
          reviewCount: newReviewCount,
          lastReviewed: now,
          nextReviewDate: isMastered ? null : getNextReviewDate(newReviewCount),
          isInWrongBook: !isMastered,
        },
      });

      res.json({
        submissionId: updated.id,
        reviewCount: updated.reviewCount,
        lastReviewed: updated.lastReviewed,
        nextReviewDate: updated.nextReviewDate,
        isInWrongBook: updated.isInWrongBook,
        mastered: isMastered,
      });
    } else {
      const nextReview = getNextReviewDate(submission.reviewCount);

      const updated = await prisma.submission.update({
        where: { id: submissionId },
        data: {
          lastReviewed: now,
          nextReviewDate: nextReview,
        },
      });

      res.json({
        submissionId: updated.id,
        reviewCount: updated.reviewCount,
        lastReviewed: updated.lastReviewed,
        nextReviewDate: updated.nextReviewDate,
        isInWrongBook: updated.isInWrongBook,
        mastered: false,
      });
    }
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.get("/stats", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const today = startOfDay(new Date());

    const allWrong = await prisma.submission.findMany({
      where: { userId, isInWrongBook: true, isCorrect: false },
      select: { reviewCount: true, nextReviewDate: true },
    });

    const total = allWrong.length;
    const dueToday = allWrong.filter(
      (s) => s.reviewCount < 3 && (!s.nextReviewDate || s.nextReviewDate <= today)
    ).length;
    const mastered = allWrong.filter((s) => s.reviewCount >= 3).length;

    res.json({ total, dueToday, mastered });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

export default router;
