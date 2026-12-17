import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

const SearchSchema = z.object({
  q: z.string().trim().min(1),
  type: z.enum(["all", "roadmaps", "questions", "projects", "posts"]).optional(),
});

router.get("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const parsed = SearchSchema.safeParse(req.query);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

    const { q, type = "all" } = parsed.data;

    const shouldSearch = (t: string) => type === "all" || type === t;

    const [roadmapItems, roadmapTotal, questionItems, questionTotal, projectItems, projectTotal, postItems, postTotal] =
      await Promise.all([
        shouldSearch("roadmaps")
          ? prisma.roadmap.findMany({
              where: {
                userId,
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
              take: 3,
              include: { nodes: { select: { id: true } } },
            })
          : Promise.resolve([]),

        shouldSearch("roadmaps")
          ? prisma.roadmap.count({
              where: {
                userId,
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
            })
          : Promise.resolve(0),

        shouldSearch("questions")
          ? prisma.question.findMany({
              where: {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
              take: 3,
              select: { id: true, title: true, language: true, difficulty: true },
            })
          : Promise.resolve([]),

        shouldSearch("questions")
          ? prisma.question.count({
              where: {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
            })
          : Promise.resolve(0),

        shouldSearch("projects")
          ? prisma.project.findMany({
              where: {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
              take: 3,
              select: { id: true, title: true, language: true, difficulty: true },
            })
          : Promise.resolve([]),

        shouldSearch("projects")
          ? prisma.project.count({
              where: {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
            })
          : Promise.resolve(0),

        shouldSearch("posts")
          ? prisma.post.findMany({
              where: {
                OR: [
                  { title: { contains: q } },
                  { content: { contains: q } },
                ],
              },
              take: 3,
              select: { id: true, title: true, category: true, createdAt: true, user: { select: { name: true } } },
            })
          : Promise.resolve([]),

        shouldSearch("posts")
          ? prisma.post.count({
              where: {
                OR: [
                  { title: { contains: q } },
                  { content: { contains: q } },
                ],
              },
            })
          : Promise.resolve(0),
      ]);

    res.json({
      roadmaps: {
        items: (roadmapItems as any[]).map((r) => ({
          id: r.id,
          title: r.title,
          nodeCount: r.nodes?.length ?? 0,
        })),
        total: roadmapTotal,
      },
      questions: {
        items: questionItems,
        total: questionTotal,
      },
      projects: {
        items: projectItems,
        total: projectTotal,
      },
      posts: {
        items: (postItems as any[]).map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          createdAt: p.createdAt,
          userName: p.user?.name ?? "Unknown",
        })),
        total: postTotal,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

export default router;
