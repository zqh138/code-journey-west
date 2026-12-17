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

function parseCareerDetailMeta(raw: string | null | undefined) {
  if (!raw || raw === "{}") return null;
  try {
    const x = JSON.parse(raw) as Record<string, unknown>;
    if (!x || typeof x !== "object") return null;
    return x;
  } catch {
    return null;
  }
}

router.get("/", async (req: AuthedRequest, res) => {
  const parsed = z.object({ category: z.string().trim().optional() }).safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

  const rows = await prisma.career.findMany({
    where: parsed.data.category ? { category: parsed.data.category } : undefined,
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      category: true,
      languages: true,
      avgSalary: true,
      demand: true,
      description: true,
      skills: true,
      roadmapTopic: true
    }
  });

  res.json(
    rows.map((x) => ({
      ...x,
      languages: parseArray(x.languages),
      skills: parseArray(x.skills)
    }))
  );
});

router.get("/:id", async (req, res) => {
  const row = await prisma.career.findUnique({ where: { id: req.params.id } });
  if (!row) return res.status(404).json({ message: "Career not found" });
  const { detailMeta: detailMetaRaw, ...rest } = row;
  res.json({
    ...rest,
    languages: parseArray(row.languages),
    skills: parseArray(row.skills),
    detailMeta: parseCareerDetailMeta(detailMetaRaw)
  });
});

router.post("/:id/generate-roadmap", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const row = await prisma.career.findUnique({ where: { id: req.params.id } });
  if (!row) return res.status(404).json({ message: "Career not found" });

  await prisma.userCareer.upsert({
    where: { userId_careerId: { userId, careerId: row.id } },
    create: { userId, careerId: row.id },
    update: {}
  });

  const level =
    row.demand === "very_high" ? "advanced" : row.demand === "high" ? "intermediate" : "beginner";
  const topic = row.roadmapTopic || `${row.title} 学习路径`;
  const context = `职业方向：${row.title}；核心技能：${parseArray(row.skills).join("、")}；主要语言：${parseArray(
    row.languages
  ).join("、")}；请生成可落地的学习路线。`;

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

