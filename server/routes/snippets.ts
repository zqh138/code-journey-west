import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

const defaultSnippets = [
  {
    title: "Python 快速统计词频",
    code: `from collections import Counter

def top_k_words(words, k=3):
    counter = Counter(words)
    return counter.most_common(k)

sample = ["python", "sql", "python", "react", "python", "sql"]
print(top_k_words(sample, 2))
`,
    language: "python",
    tags: ["工具函数", "数据结构"],
    description: "面试和刷题里很常用的词频统计模板。",
    sourceType: "manual",
  },
  {
    title: "Python 双指针去重模板",
    code: `def remove_duplicates(nums):
    if not nums:
        return 0

    slow = 0
    for fast in range(1, len(nums)):
        if nums[fast] != nums[slow]:
            slow += 1
            nums[slow] = nums[fast]
    return slow + 1

arr = [1, 1, 2, 2, 3, 4, 4]
length = remove_duplicates(arr)
print(length, arr[:length])
`,
    language: "python",
    tags: ["算法", "双指针"],
    description: "有序数组去重的经典写法，刷题高频。",
    sourceType: "manual",
  },
  {
    title: "SQL 按天统计活跃用户",
    code: `SELECT
  DATE(created_at) AS day,
  COUNT(DISTINCT user_id) AS active_users
FROM user_logs
WHERE created_at >= DATE('now', '-7 day')
GROUP BY DATE(created_at)
ORDER BY day ASC;`,
    language: "sql",
    tags: ["数据库", "统计"],
    description: "做报表和周报时常用的日活统计 SQL。",
    sourceType: "manual",
  },
  {
    title: "JavaScript 防抖函数",
    code: `function debounce(fn, delay = 300) {
  let timer = null;

  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

const handleSearch = debounce((keyword) => {
  console.log("search:", keyword);
}, 400);`,
    language: "javascript",
    tags: ["Web", "工具函数"],
    description: "搜索框、输入联想这类场景的常见工具。",
    sourceType: "manual",
  },
  {
    title: "TypeScript 按 id 建立索引",
    code: `type Item = {
  id: string;
  name: string;
};

function indexById(list: Item[]) {
  return list.reduce<Record<string, Item>>((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});
}

console.log(indexById([
  { id: "u1", name: "Alice" },
  { id: "u2", name: "Bob" },
]));`,
    language: "typescript",
    tags: ["工具函数", "Web"],
    description: "前端列表转字典时非常顺手的小模板。",
    sourceType: "manual",
  },
];

async function ensureDefaultSnippets(userId: string) {
  const count = await prisma.codeSnippet.count({ where: { userId } });
  if (count > 0) return;

  await prisma.codeSnippet.createMany({
    data: defaultSnippets.map((snippet) => ({
      userId,
      title: snippet.title,
      code: snippet.code,
      language: snippet.language,
      tags: JSON.stringify(snippet.tags),
      description: snippet.description,
      sourceType: snippet.sourceType,
    })),
  });
}

router.get("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    await ensureDefaultSnippets(userId);

    const parsed = z
      .object({
        language: z.string().min(1).optional(),
        tag: z.string().min(1).optional(),
        q: z.string().min(1).optional(),
      })
      .safeParse(req.query);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

    const { language, tag, q } = parsed.data;

    const where: any = { userId };
    if (language) where.language = language;
    if (tag) where.tags = { contains: tag };
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { code: { contains: q } },
      ];
    }

    const snippets = await prisma.codeSnippet.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      items: snippets.map((s) => ({
        ...s,
        tags: (() => {
          try { return JSON.parse(s.tags); } catch { return []; }
        })(),
      }))
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

const CreateSnippetSchema = z.object({
  title: z.string().trim().min(1).max(200),
  code: z.string().min(1),
  language: z.string().trim().min(1),
  tags: z.array(z.string().trim().min(1)).optional(),
  description: z.string().optional(),
  sourceType: z.string().optional(),
  sourceId: z.string().optional(),
});

router.post("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const parsed = CreateSnippetSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

    const { title, code, language, tags, description, sourceType, sourceId } = parsed.data;

    const snippet = await prisma.codeSnippet.create({
      data: {
        userId,
        title,
        code,
        language,
        tags: JSON.stringify(tags ?? []),
        description,
        sourceType,
        sourceId,
      },
    });

    res.status(201).json({
      ...snippet,
      tags: tags ?? [],
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

const UpdateSnippetSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  code: z.string().min(1).optional(),
  language: z.string().trim().min(1).optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  description: z.string().optional(),
});

router.put("/:id", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const parsed = UpdateSnippetSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

    const existing = await prisma.codeSnippet.findUnique({ where: { id }, select: { userId: true } });
    if (!existing) return res.status(404).json({ message: "Snippet not found" });
    if (existing.userId !== userId) return res.status(403).json({ message: "Only owner can update" });

    const data: any = {};
    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.code !== undefined) data.code = parsed.data.code;
    if (parsed.data.language !== undefined) data.language = parsed.data.language;
    if (parsed.data.tags !== undefined) data.tags = JSON.stringify(parsed.data.tags);
    if (parsed.data.description !== undefined) data.description = parsed.data.description;

    const updated = await prisma.codeSnippet.update({ where: { id }, data });

    res.json({
      ...updated,
      tags: (() => {
        try { return JSON.parse(updated.tags); } catch { return []; }
      })(),
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

router.delete("/:id", async (req: AuthedRequest, res) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const existing = await prisma.codeSnippet.findUnique({ where: { id }, select: { userId: true } });
    if (!existing) return res.status(404).json({ message: "Snippet not found" });
    if (existing.userId !== userId) return res.status(403).json({ message: "Only owner can delete" });

    await prisma.codeSnippet.delete({ where: { id } });
    res.status(204).send();
  } catch (err: any) {
    res.status(500).json({ message: err.message ?? "Internal error" });
  }
});

export default router;
