import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";
import { addPoints } from "./points.js";

const router = Router();
router.use(authMiddleware);

const languageEnum = z.enum(["javascript", "python", "java", "go", "fullstack"]);
const difficultyEnum = z.enum(["beginner", "intermediate", "advanced"]);
const statusEnum = z.enum(["not_started", "in_progress", "done"]);

type Radar = { tech: number; volume: number; breadth: number; practicality: number; fun: number };
type ProjectRich = {
  previewVariant: string;
  radar: Radar;
  techStackDetail: string;
  structureDiagram: string;
  codeSnippets: { title: string; lang: string; code: string }[];
  completionShowcase: string;
  badge: { name: string; short: string; emoji: string };
};

function clamp5(n: number) {
  if (!Number.isFinite(n)) return 3;
  return Math.min(5, Math.max(1, Math.round(n)));
}

function parseProjectRich(raw: string | null | undefined): ProjectRich {
  const d: ProjectRich = {
    previewVariant: "default",
    radar: { tech: 3, volume: 3, breadth: 3, practicality: 3, fun: 3 },
    techStackDetail: "",
    structureDiagram: "",
    codeSnippets: [],
    completionShowcase: "",
    badge: { name: "项目实践", short: "PRJ", emoji: "🏅" }
  };
  if (!raw) return d;
  try {
    const j = JSON.parse(raw) as Record<string, unknown>;
    const r = (j.radar as Partial<Radar>) || {};
    d.previewVariant = typeof j.previewVariant === "string" ? j.previewVariant : d.previewVariant;
    d.radar = {
      tech: clamp5(Number(r.tech ?? d.radar.tech)),
      volume: clamp5(Number(r.volume ?? d.radar.volume)),
      breadth: clamp5(Number(r.breadth ?? d.radar.breadth)),
      practicality: clamp5(Number(r.practicality ?? d.radar.practicality)),
      fun: clamp5(Number(r.fun ?? d.radar.fun))
    };
    d.techStackDetail = typeof j.techStackDetail === "string" ? j.techStackDetail : "";
    d.structureDiagram = typeof j.structureDiagram === "string" ? j.structureDiagram : "";
    d.codeSnippets = Array.isArray(j.codeSnippets)
      ? (j.codeSnippets as { title?: string; lang?: string; code?: string }[])
          .filter((x) => x && typeof x.code === "string")
          .map((x) => ({
            title: String(x.title ?? "片段"),
            lang: String(x.lang ?? "text"),
            code: String(x.code)
          }))
          .slice(0, 5)
      : [];
    d.completionShowcase = typeof j.completionShowcase === "string" ? j.completionShowcase : "";
    const b = j.badge as Record<string, unknown> | undefined;
    if (b && typeof b === "object") {
      d.badge = {
        name: String(b.name ?? d.badge.name),
        short: String(b.short ?? d.badge.short),
        emoji: String(b.emoji ?? d.badge.emoji)
      };
    }
  } catch {
    /* keep defaults */
  }
  return d;
}

function radarAvg(r: Radar) {
  const x = (r.tech + r.volume + r.breadth + r.practicality + r.fun) / 5;
  return Math.round(x * 10) / 10;
}

function parseJsonArray<T = unknown>(raw: string | null | undefined, fallback: T[] = []) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

router.get("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const q = z
    .object({
      language: languageEnum.optional(),
      difficulty: difficultyEnum.optional(),
      status: statusEnum.optional()
    })
    .safeParse(req.query);
  if (!q.success) return res.status(400).json({ message: "Invalid query", issues: q.error.issues });

  const projects = await prisma.project.findMany({
    where: {
      ...(q.data.language ? { language: q.data.language } : {}),
      ...(q.data.difficulty ? { difficulty: q.data.difficulty } : {})
    },
    orderBy: [{ difficulty: "asc" }, { estimatedDays: "asc" }, { title: "asc" }],
    include: { userProjects: { where: { userId }, select: { status: true, completedSteps: true } } }
  });

  const shaped = projects
    .map((p) => {
      const up = p.userProjects[0];
      const status = (up?.status as "not_started" | "in_progress" | "done" | undefined) ?? "not_started";
      const steps = parseJsonArray<any>(p.steps, []);
      const completed = parseJsonArray<number>(up?.completedSteps, []);
      const rich = parseProjectRich(p.extraMeta);
      return {
        id: p.id,
        title: p.title,
        description: p.description,
        language: p.language,
        difficulty: p.difficulty,
        estimatedDays: p.estimatedDays,
        tags: parseJsonArray<string>(p.tags, []),
        coverEmoji: p.coverEmoji,
        githubUrl: p.githubUrl,
        previewUrl: p.previewUrl,
        status,
        progress: steps.length ? Math.round((completed.length / steps.length) * 100) : 0,
        previewVariant: rich.previewVariant,
        badge: rich.badge,
        radarAvg: radarAvg(rich.radar)
      };
    })
    .filter((x) => (q.data.status ? x.status === q.data.status : true));

  res.json(shaped);
});

router.get("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { userProjects: { where: { userId }, select: { status: true, completedSteps: true } } }
  });
  if (!project) return res.status(404).json({ message: "Project not found" });

  const up = project.userProjects[0];
  const status = (up?.status as "not_started" | "in_progress" | "done" | undefined) ?? "not_started";
  const completedSteps = parseJsonArray<number>(up?.completedSteps, []);
  const steps = parseJsonArray<any>(project.steps, []);
  const rich = parseProjectRich(project.extraMeta);

  res.json({
    id: project.id,
    title: project.title,
    description: project.description,
    language: project.language,
    difficulty: project.difficulty,
    estimatedDays: project.estimatedDays,
    tags: parseJsonArray<string>(project.tags, []),
    steps,
    githubUrl: project.githubUrl,
    previewUrl: project.previewUrl,
    coverEmoji: project.coverEmoji,
    status,
    completedSteps,
    progress: steps.length ? Math.round((completedSteps.length / steps.length) * 100) : 0,
    rich
  });
});

const StatusSchema = z.object({
  status: statusEnum
});

router.patch("/:id/status", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = StatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const exists = await prisma.project.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return res.status(404).json({ message: "Project not found" });

  const up = await prisma.userProject.upsert({
    where: { userId_projectId: { userId, projectId: id } },
    create: { userId, projectId: id, status: parsed.data.status, completedSteps: "[]" },
    update: { status: parsed.data.status }
  });
  res.json(up);
});

const StepsSchema = z.object({
  completedSteps: z.array(z.number().int().min(0))
});

router.patch("/:id/steps", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = StepsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const project = await prisma.project.findUnique({ where: { id }, select: { id: true, steps: true } });
  if (!project) return res.status(404).json({ message: "Project not found" });
  const steps = parseJsonArray<any>(project.steps, []);
  const maxIdx = Math.max(0, steps.length - 1);
  const safe = Array.from(new Set(parsed.data.completedSteps.filter((x) => x >= 0 && x <= maxIdx))).sort((a, b) => a - b);

  const status: "not_started" | "in_progress" | "done" =
    safe.length === 0 ? "not_started" : safe.length >= steps.length && steps.length > 0 ? "done" : "in_progress";

  const existingUp = await prisma.userProject.findUnique({
    where: { userId_projectId: { userId, projectId: id } },
    select: { status: true }
  });
  const wasDone = existingUp?.status === "done";

  const up = await prisma.userProject.upsert({
    where: { userId_projectId: { userId, projectId: id } },
    create: { userId, projectId: id, status, completedSteps: JSON.stringify(safe) },
    update: { status, completedSteps: JSON.stringify(safe) }
  });

  if (status === "done" && !wasDone) {
    await addPoints(userId, "project_done", 50, "完成实战项目").catch(() => {});
  }

  res.json({
    status: up.status,
    completedSteps: safe,
    progress: steps.length ? Math.round((safe.length / steps.length) * 100) : 0
  });
});

export default router;

