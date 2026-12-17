import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

function parseArray(raw: string) {
  try {
    const x = JSON.parse(raw);
    return Array.isArray(x) ? x.map((v) => String(v)) : [];
  } catch {
    return [];
  }
}

function parseDetailMeta(raw: string | null | undefined) {
  if (!raw || raw === "{}") return null;
  try {
    const x = JSON.parse(raw) as Record<string, unknown>;
    if (!x || typeof x !== "object") return null;
    return x;
  } catch {
    return null;
  }
}

router.get("/", async (req, res) => {
  const parsed = z
    .object({
      category: z.string().trim().optional(),
      sort: z.enum(["goldValue"]).optional()
    })
    .safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

  const rows = await prisma.competition.findMany({
    where: parsed.data.category ? { category: parsed.data.category } : undefined,
    orderBy: [{ goldValue: "desc" }, { level: "asc" }],
    select: {
      id: true,
      name: true,
      shortName: true,
      level: true,
      goldValue: true,
      category: true,
      organizer: true,
      frequency: true,
      description: true,
      requirements: true,
      awards: true,
      officialUrl: true,
      tips: true
    }
  });
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const row = await prisma.competition.findUnique({ where: { id: req.params.id } });
  if (!row) return res.status(404).json({ message: "Competition not found" });
  const ranking = await prisma.competition.count({ where: { goldValue: { gt: row.goldValue } } });
  const { detailMeta: detailMetaRaw, ...rest } = row;
  res.json({ ...rest, rank: ranking + 1, detailMeta: parseDetailMeta(detailMetaRaw) });
});

router.get("/:id/questions", async (req, res) => {
  const parsed = z
    .object({
      difficulty: z.string().optional(),
      year: z.coerce.number().int().optional()
    })
    .safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

  const exists = await prisma.competition.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!exists) return res.status(404).json({ message: "Competition not found" });

  const rows = await prisma.compQuestion.findMany({
    where: {
      competitionId: req.params.id,
      ...(parsed.data.difficulty ? { difficulty: parsed.data.difficulty } : {}),
      ...(parsed.data.year ? { year: parsed.data.year } : {})
    },
    orderBy: [{ year: "desc" }, { difficulty: "asc" }]
  });
  res.json(
    rows.map((x) => ({
      ...x,
      tags: parseArray(x.tags)
    }))
  );
});

router.post("/:id/generate-roadmap", async (req: AuthedRequest, res) => {
  const row = await prisma.competition.findUnique({ where: { id: req.params.id } });
  if (!row) return res.status(404).json({ message: "Competition not found" });

  const level = row.goldValue >= 90 ? "advanced" : row.goldValue >= 80 ? "intermediate" : "beginner";
  const topic = `${row.name} 备赛学习路径`;
  const context = `竞赛类别：${row.category}；主办方：${row.organizer}；备赛建议：${row.tips}；请生成系统备赛路径。`;

  const header = req.headers.authorization ?? "";
  const base = `http://127.0.0.1:${process.env.PORT ?? 4000}`;
  const r = await fetch(`${base}/api/ai/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: header },
    body: JSON.stringify({ topic, level, context })
  });
  const data = await r.json();
  if (!r.ok) return res.status(r.status).json(data);
  return res.status(201).json(data);
});

export default router;

