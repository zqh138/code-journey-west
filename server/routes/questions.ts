import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";
import { addPoints } from "./points.js";

const router = Router();
router.use(authMiddleware);

const languageEnum = z.enum(["javascript", "python", "java", "go", "cpp", "css", "html"]);
const difficultyEnum = z.enum(["easy", "medium", "hard"]);
const typeEnum = z.enum(["choice", "code", "bug_find", "read_code", "fill_blank", "design"]);
const submitLanguageEnum = z.enum([
  "cpp",
  "java",
  "python3",
  "python",
  "javascript",
  "typescript",
  "csharp",
  "c",
  "go",
  "kotlin",
  "swift",
  "rust"
]);

const CHOICE_LIKE = new Set(["choice", "bug_find", "read_code", "design"]);

function norm(s: string) {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

function parseExtraMeta(raw: string | null | undefined) {
  if (!raw)
    return {
      starRating: null as number | null,
      avgPassMinutes: null as number | null,
      tags: [] as string[],
      videoUrl: null as string | null
    };
  try {
    const j = JSON.parse(raw) as Record<string, unknown>;
    return {
      starRating: typeof j.starRating === "number" ? j.starRating : null,
      avgPassMinutes: typeof j.avgPassMinutes === "number" ? j.avgPassMinutes : null,
      tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
      videoUrl: typeof j.videoUrl === "string" ? j.videoUrl : null
    };
  } catch {
    return { starRating: null, avgPassMinutes: null, tags: [], videoUrl: null };
  }
}

function inferStars(difficulty: string, meta: ReturnType<typeof parseExtraMeta>) {
  if (meta.starRating != null && meta.starRating >= 1 && meta.starRating <= 5) return meta.starRating;
  if (difficulty === "easy") return 2;
  if (difficulty === "medium") return 3;
  return 4;
}

function splitKeywords(s: string) {
  return s
    .split(/[\n,，;；|]/g)
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

function isFillBlankCorrect(expectedRaw: string, userAnswer: string) {
  const keys = splitKeywords(expectedRaw);
  const got = norm(userAnswer);
  if (!got) return false;
  if (keys.length === 0) return got.length >= 1;
  return keys.every((k) => got.includes(k));
}

function isAnswerCorrect(question: { type: string; answer: string }, userAnswer: string) {
  const expected = norm(question.answer);
  const got = norm(userAnswer);
  if (!expected || !got) return false;
  if (CHOICE_LIKE.has(question.type)) return expected === got;
  if (question.type === "fill_blank") return isFillBlankCorrect(question.answer, userAnswer);
  // 编程题用“标准答案片段包含”做轻量判定，方便体验
  return got === expected || got.includes(expected);
}

function looksCompileError(code: string) {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "}": "{", "]": "[" };
  for (const ch of code) {
    if (ch === "(" || ch === "{" || ch === "[") stack.push(ch);
    if (ch === ")" || ch === "}" || ch === "]") {
      const need = pairs[ch];
      const popped = stack.pop();
      if (popped !== need) return true;
    }
  }
  return stack.length > 0;
}

function calendarDayUtc(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function utcDayRange(day: string) {
  const start = new Date(`${day}T00:00:00.000Z`);
  const end = new Date(`${day}T23:59:59.999Z`);
  return { start, end };
}

function addCalendarDays(day: string, delta: number) {
  const d = new Date(`${day}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

async function dailyQuestionId(): Promise<string | null> {
  const rows = await prisma.question.findMany({ select: { id: true }, orderBy: { id: "asc" } });
  if (!rows.length) return null;
  const day = calendarDayUtc();
  let h = 0;
  for (let i = 0; i < day.length; i++) h = (Math.imul(31, h) + day.charCodeAt(i)) | 0;
  const idx = Math.abs(h) % rows.length;
  return rows[idx]!.id;
}

function listItemExtras(extraMeta: string, difficulty: string) {
  const m = parseExtraMeta(extraMeta);
  return {
    starRating: inferStars(difficulty, m),
    avgPassMinutes: m.avgPassMinutes,
    tags: m.tags,
    videoUrl: m.videoUrl
  };
}

router.get("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const q = z
    .object({
      language: languageEnum.optional(),
      difficulty: difficultyEnum.optional(),
      type: typeEnum.optional(),
      page: z.coerce.number().int().min(1).optional()
    })
    .safeParse(req.query);

  if (!q.success) return res.status(400).json({ message: "Invalid query", issues: q.error.issues });

  const page = q.data.page ?? 1;
  const pageSize = 12;
  const where = {
    ...(q.data.language ? { language: q.data.language } : {}),
    ...(q.data.difficulty ? { difficulty: q.data.difficulty } : {}),
    ...(q.data.type ? { type: q.data.type } : {})
  };

  const [total, list] = await Promise.all([
    prisma.question.count({ where }),
    prisma.question.findMany({
      where,
      orderBy: [{ createdAt: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        language: true,
        difficulty: true,
        type: true,
        extraMeta: true,
        createdAt: true
      }
    })
  ]);

  const ids = list.map((x) => x.id);
  const solvedRows =
    ids.length > 0
      ? await prisma.submission.findMany({
          where: { userId, isCorrect: true, questionId: { in: ids } },
          orderBy: { createdAt: "desc" },
          select: { questionId: true, language: true }
        })
      : [];
  const solvedLangMap = new Map<string, string | null>();
  for (const row of solvedRows) {
    if (!solvedLangMap.has(row.questionId)) solvedLangMap.set(row.questionId, row.language ?? null);
  }
  const solvedSet = new Set(Array.from(solvedLangMap.keys()));

  res.json({
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    items: list.map((item, i) => ({
      id: item.id,
      title: item.title,
      language: item.language,
      difficulty: item.difficulty,
      type: item.type,
      createdAt: item.createdAt,
      ...listItemExtras(item.extraMeta, item.difficulty),
      index: (page - 1) * pageSize + i + 1,
      solved: solvedSet.has(item.id),
      solvedLanguage: solvedLangMap.get(item.id) ?? null
    }))
  });
});

router.get("/daily", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const today = calendarDayUtc();
  const { start, end } = utcDayRange(today);
  const qid = await dailyQuestionId();
  if (!qid) {
    return res.json({
      date: today,
      question: null,
      dailyStreak: 0,
      practicePoints: 0,
      todayCompleted: false,
      todayBonusGranted: false
    });
  }

  const [question, user, solvedToday] = await Promise.all([
    prisma.question.findUnique({
      where: { id: qid },
      select: {
        id: true,
        title: true,
        language: true,
        difficulty: true,
        type: true,
        extraMeta: true,
        createdAt: true
      }
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        dailyStreak: true,
        practicePoints: true,
        lastDailyBonusDate: true,
        lastDailyCheckinDate: true
      }
    }),
    prisma.submission.findFirst({
      where: { userId, questionId: qid, isCorrect: true, createdAt: { gte: start, lte: end } },
      select: { id: true }
    })
  ]);

  if (!question) {
    return res.json({
      date: today,
      question: null,
      dailyStreak: user?.dailyStreak ?? 0,
      practicePoints: user?.practicePoints ?? 0,
      todayCompleted: false,
      todayBonusGranted: false
    });
  }

  const meta = listItemExtras(question.extraMeta, question.difficulty);
  res.json({
    date: today,
    question: {
      id: question.id,
      title: question.title,
      language: question.language,
      difficulty: question.difficulty,
      type: question.type,
      createdAt: question.createdAt,
      ...meta
    },
    dailyStreak: user?.dailyStreak ?? 0,
    practicePoints: user?.practicePoints ?? 0,
    todayCompleted: !!solvedToday,
    todayBonusGranted: user?.lastDailyBonusDate === today
  });
});

router.delete("/:id/comments/:commentId", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id: questionId, commentId } = req.params;
  const row = await prisma.questionComment.findFirst({
    where: { id: commentId, questionId },
    select: { userId: true }
  });
  if (!row) return res.status(404).json({ message: "Comment not found" });
  if (row.userId !== userId) return res.status(403).json({ message: "Forbidden" });
  await prisma.questionComment.delete({ where: { id: commentId } });
  res.json({ ok: true });
});

router.get("/:id/comments", async (req: AuthedRequest, res) => {
  const { id: questionId } = req.params;
  const exists = await prisma.question.count({ where: { id: questionId } });
  if (!exists) return res.status(404).json({ message: "Question not found" });
  const rows = await prisma.questionComment.findMany({
    where: { questionId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      content: true,
      createdAt: true,
      user: { select: { id: true, name: true } }
    }
  });
  res.json({ items: rows.map((r) => ({ id: r.id, content: r.content, createdAt: r.createdAt, user: r.user })) });
});

const CommentSchema = z.object({
  content: z.string().trim().min(1).max(4000)
});

router.post("/:id/comments", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id: questionId } = req.params;
  const parsed = CommentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });
  const exists = await prisma.question.count({ where: { id: questionId } });
  if (!exists) return res.status(404).json({ message: "Question not found" });
  const row = await prisma.questionComment.create({
    data: { userId, questionId, content: parsed.data.content },
    select: {
      id: true,
      content: true,
      createdAt: true,
      user: { select: { id: true, name: true } }
    }
  });
  res.status(201).json(row);
});

router.get("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;

  const question = await prisma.question.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      language: true,
      difficulty: true,
      type: true,
      options: true,
      explanation: true,
      extraMeta: true,
      createdAt: true
    }
  });
  if (!question) return res.status(404).json({ message: "Question not found" });

  const solvedSubmission = await prisma.submission.findFirst({
    where: { userId, questionId: id, isCorrect: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, language: true }
  });
  const solved = !!solvedSubmission;
  const [submissionsCount, passCount, metaParsed, similarPool] = await Promise.all([
    prisma.submission.count({ where: { questionId: id } }),
    prisma.submission.count({ where: { questionId: id, isCorrect: true } }),
    Promise.resolve(parseExtraMeta(question.extraMeta)),
    prisma.question.findMany({
      where: { id: { not: id }, language: question.language },
      take: 40,
      select: { id: true, title: true, type: true, difficulty: true, extraMeta: true }
    })
  ]);
  const acceptance = submissionsCount > 0 ? Math.round((passCount / submissionsCount) * 1000) / 10 : 0;

  const tagSet = new Set(metaParsed.tags.map((t) => t.toLowerCase()));
  const scored = similarPool
    .map((q) => {
      const t = parseExtraMeta(q.extraMeta).tags.map((x) => x.toLowerCase());
      let score = 0;
      for (const x of t) if (tagSet.has(x)) score++;
      return { ...q, score };
    })
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 3);

  const similar = scored.map((q) => ({
    id: q.id,
    title: q.title,
    difficulty: q.difficulty,
    type: q.type,
    starRating: inferStars(q.difficulty, parseExtraMeta(q.extraMeta))
  }));

  res.json({
    ...question,
    ...listItemExtras(question.extraMeta, question.difficulty),
    solved,
    solvedLanguage: solvedSubmission?.language ?? null,
    similar,
    stats: {
      submissionsCount,
      passCount,
      acceptance
    }
  });
});

const SubmitSchema = z.object({
  answer: z.string().trim().optional(),
  language: submitLanguageEnum.optional(),
  code: z.string().optional()
});

router.post("/:id/submit", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = SubmitSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const question = await prisma.question.findUnique({
    where: { id },
    select: { id: true, difficulty: true, type: true, answer: true, explanation: true }
  });
  if (!question) return res.status(404).json({ message: "Question not found" });

  const answer = parsed.data.answer?.trim() ?? "";
  const language = parsed.data.language ?? null;
  const code = parsed.data.code ?? (question.type === "code" ? answer : "");
  let judge: "accepted" | "wrong_answer" | "compile_error" = "wrong_answer";
  let runtime: number | null = null;
  let isCorrect = false;

  if (CHOICE_LIKE.has(question.type) || question.type === "fill_blank") {
    const text = CHOICE_LIKE.has(question.type) ? answer : answer;
    isCorrect = isAnswerCorrect(question, text);
    judge = isCorrect ? "accepted" : "wrong_answer";
  } else {
    const codeNorm = norm(code);
    const keywords = splitKeywords(question.answer);
    const hasKeyword = keywords.length > 0 ? keywords.some((k) => codeNorm.includes(k)) : true;
    if (looksCompileError(code)) {
      judge = "compile_error";
      isCorrect = false;
    } else {
      isCorrect = codeNorm.length > 20 && hasKeyword;
      judge = isCorrect ? "accepted" : "wrong_answer";
    }
    if (isCorrect) runtime = Math.floor(24 + Math.random() * 260);
  }

  const today = calendarDayUtc();
  const { start, end } = utcDayRange(today);
  const dailyId = await dailyQuestionId();

  const result = await prisma.$transaction(async (tx) => {
    const priorCorrectToday =
      dailyId === id
        ? await tx.submission.count({
            where: {
              userId,
              questionId: id,
              isCorrect: true,
              createdAt: { gte: start, lte: end }
            }
          })
        : 999;

    const prevCorrect = await tx.submission.findFirst({
      where: { userId, questionId: id, isCorrect: true },
      select: { id: true }
    });

    const sub = await tx.submission.create({
      data: {
        userId,
        questionId: id,
        answer: CHOICE_LIKE.has(question.type) || question.type === "fill_blank" ? answer : "",
        language,
        code: question.type === "code" ? code : null,
        runtime,
        isCorrect,
        isInWrongBook: !isCorrect,
        nextReviewDate: !isCorrect ? new Date(Date.now() + 86400000) : null
      }
    });

    let dailyBonus: { points: number; streak: number } | null = null;

    if (isCorrect && !prevCorrect) {
      await tx.user.update({
        where: { id: userId },
        data: {
          totalSolved: { increment: 1 },
          easySolved: question.difficulty === "easy" ? { increment: 1 } : undefined,
          mediumSolved: question.difficulty === "medium" ? { increment: 1 } : undefined,
          hardSolved: question.difficulty === "hard" ? { increment: 1 } : undefined
        }
      });
    }

    if (isCorrect && dailyId === id && priorCorrectToday === 0) {
      const u = await tx.user.findUnique({
        where: { id: userId },
        select: {
          practicePoints: true,
          dailyStreak: true,
          lastDailyBonusDate: true,
          lastDailyCheckinDate: true
        }
      });
      if (u) {
        const yesterday = addCalendarDays(today, -1);
        let nextStreak = u.dailyStreak;
        if (u.lastDailyCheckinDate === today) {
          nextStreak = u.dailyStreak;
        } else if (u.lastDailyCheckinDate === yesterday) {
          nextStreak = u.dailyStreak + 1;
        } else {
          nextStreak = 1;
        }
        const pointsAdd = u.lastDailyBonusDate === today ? 0 : 10;
        await tx.user.update({
          where: { id: userId },
          data: {
            dailyStreak: nextStreak,
            lastDailyCheckinDate: today,
            ...(pointsAdd
              ? {
                  practicePoints: { increment: 10 },
                  lastDailyBonusDate: today
                }
              : {})
          }
        });
        if (pointsAdd) dailyBonus = { points: 10, streak: nextStreak };
        else dailyBonus = { points: 0, streak: nextStreak };
      }
    }

    const user = await tx.user.findUnique({
      where: { id: userId },
      select: {
        totalSolved: true,
        easySolved: true,
        mediumSolved: true,
        hardSolved: true,
        practicePoints: true,
        dailyStreak: true
      }
    });
    return { firstPassCorrect: isCorrect && !prevCorrect, user, dailyBonus, difficulty: question.difficulty };
  });

  if (result.firstPassCorrect) {
    const pts = result.difficulty === "easy" ? 5 : result.difficulty === "medium" ? 10 : 20;
    await addPoints(userId, "quiz_correct", pts, `刷题答对(${result.difficulty})`).catch(() => {});
  }

  res.json({
    isCorrect,
    judge,
    runtime,
    language,
    firstPassCorrect: result.firstPassCorrect,
    correctAnswer: isCorrect ? undefined : question.answer,
    explanation: question.explanation,
    stats: result.user,
    dailyBonus: result.dailyBonus
  });
});

export default router;
