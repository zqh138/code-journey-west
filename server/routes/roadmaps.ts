import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { localizeChineseResources } from "../src/lib/resourceLocalization.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();

router.use(authMiddleware);

router.get("/stats", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;

  const [roadmapsCount, doneNodesCount, user] = await Promise.all([
    prisma.roadmap.count({ where: { userId } }),
    prisma.node.count({ where: { status: "done", roadmap: { userId } } }),
    prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true, aiUsage: true } })
  ]);

  if (!user) return res.status(404).json({ message: "User not found" });

  const ms = Date.now() - user.createdAt.getTime();
  const registeredDays = Math.max(1, Math.floor(ms / (1000 * 60 * 60 * 24)) + 1);

  res.json({
    roadmapsCount,
    doneNodesCount,
    registeredDays,
    aiUsage: user.aiUsage
  });
});

router.get("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const roadmaps = await prisma.roadmap.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { nodes: true }
  });

  const shaped = roadmaps.map((r) => {
    const total = r.nodes.length;
    const done = r.nodes.filter((n) => n.status === "done").length;
    const inProgress = r.nodes.filter((n) => n.status === "in_progress").length;
    const pending = total - done - inProgress;
    return {
      id: r.id,
      title: r.title,
      description: r.description,
      createdAt: r.createdAt,
      nodeCount: total,
      doneCount: done,
      inProgressCount: inProgress,
      pendingCount: pending
    };
  });

  res.json(shaped);
});

const CreateRoadmapSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable()
});

router.post("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const parsed = CreateRoadmapSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const roadmap = await prisma.roadmap.create({
    data: {
      userId,
      title: parsed.data.title,
      description: parsed.data.description ?? null
    }
  });
  res.status(201).json(roadmap);
});

router.get("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;

  const roadmap = await prisma.roadmap.findFirst({
    where: { id, userId },
    include: { nodes: { include: { resources: true } } }
  });
  if (!roadmap) return res.status(404).json({ message: "Not found" });
  res.json({
    ...roadmap,
    nodes: roadmap.nodes.map((node) => ({
      ...node,
      resources: localizeChineseResources(node.resources, {
        roadmapTitle: roadmap.title,
        nodeLabel: node.label
      })
    }))
  });
});

const UpdateRoadmapSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable()
});

router.put("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = UpdateRoadmapSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const existing = await prisma.roadmap.findFirst({ where: { id, userId } });
  if (!existing) return res.status(404).json({ message: "Not found" });

  const updated = await prisma.roadmap.update({
    where: { id },
    data: {
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {})
    }
  });
  res.json(updated);
});

router.delete("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;

  const existing = await prisma.roadmap.findFirst({ where: { id, userId } });
  if (!existing) return res.status(404).json({ message: "Not found" });

  await prisma.roadmap.delete({ where: { id } });
  res.status(204).send();
});

export default router;
