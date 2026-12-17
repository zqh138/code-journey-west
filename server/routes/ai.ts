import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { localizeChineseResources } from "../src/lib/resourceLocalization.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

const GenerateSchema = z.object({
  topic: z.string().min(1),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  context: z.string().trim().min(1).max(2000).optional()
});

type AiResource = { title: string; url: string; type?: "video" | "article" | "book" };
type AiNode = {
  label: string;
  description: string;
  estimatedDays: number;
  resources: AiResource[];
};

function computePositions(count: number) {
  // left-to-right, layered
  const xGap = 260;
  const yGap = 140;
  const perCol = 4;
  return Array.from({ length: count }).map((_, i) => {
    const col = Math.floor(i / perCol);
    const row = i % perCol;
    return { x: col * xGap, y: row * yGap };
  });
}

/** 从混有说明文字的回复里抽出第一个完整 JSON 对象/数组（粗略处理字符串内的引号） */
function extractBalancedJson(text: string): string | null {
  const start = text.search(/[\[{]/);
  if (start < 0) return null;
  const open = text[start]!;
  const close = open === "{" ? "}" : "]";
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i]!;
    if (inStr) {
      if (esc) {
        esc = false;
        continue;
      }
      if (c === "\\") {
        esc = true;
        continue;
      }
      if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') {
      inStr = true;
      continue;
    }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

function safeJsonParse(text: string): unknown {
  const trimmed = text.trim();
  let body = trimmed;
  if (trimmed.startsWith("```")) {
    body = trimmed.replace(/^```[a-zA-Z]*\n?/, "").replace(/```[\s\S]*$/, "").trim();
  }
  try {
    return JSON.parse(body);
  } catch {
    const extracted = extractBalancedJson(trimmed) ?? extractBalancedJson(body);
    if (extracted) return JSON.parse(extracted);
    throw new Error("JSON parse failed");
  }
}

function pickString(o: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

function pickNumber(o: Record<string, unknown>, keys: string[]): number | undefined {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "number" && Number.isFinite(v)) return Math.max(1, Math.round(v));
    if (typeof v === "string") {
      const n = parseInt(v.replace(/[^\d]/g, ""), 10);
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return undefined;
}

function normalizeResources(x: unknown): AiResource[] {
  if (!Array.isArray(x)) return [];
  const out: AiResource[] = [];
  for (const r of x) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const title = String(o.title ?? o.name ?? "资料").trim() || "资料";
    const url = String(o.url ?? o.link ?? o.href ?? "https://example.com").trim() || "https://example.com";
    const typeRaw = o.type;
    const type: AiResource["type"] =
      typeRaw === "video" || typeRaw === "book" || typeRaw === "article" ? typeRaw : "article";
    out.push({ title, url, type });
  }
  return out.slice(0, 3);
}

const NODE_ARRAY_KEYS = [
  "nodes",
  "steps",
  "path",
  "learningPath",
  "learning_path",
  "items",
  "stages",
  "milestones",
  "roadmap"
] as const;

function findNodeArray(obj: Record<string, unknown>): unknown[] | null {
  for (const k of NODE_ARRAY_KEYS) {
    const v = obj[k];
    if (Array.isArray(v) && v.length > 0) return v;
  }
  const data = obj["data"];
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const inner = findNodeArray(data as Record<string, unknown>);
    if (inner) return inner;
  }
  return null;
}

/** 把模型各种形态的 JSON 收成统一的 AiNode[] */
function normalizeAiNodes(json: unknown): AiNode[] | null {
  let arr: unknown[] | null = null;
  if (Array.isArray(json)) {
    const first = json[0];
    if (first && typeof first === "object" && !Array.isArray(first)) arr = json;
  } else if (json && typeof json === "object") {
    arr = findNodeArray(json as Record<string, unknown>);
  }
  if (!arr || arr.length < 1) return null;

  const nodes: AiNode[] = [];
  for (const item of arr) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const n = item as Record<string, unknown>;
    const label = pickString(n, ["label", "name", "title", "step", "topic", "stage", "phase"]);
    if (!label) continue;
    const description =
      pickString(n, ["description", "summary", "detail", "content", "desc", "goal", "objective"]) || "（模型未提供简介）";
    const estimatedDays =
      pickNumber(n, ["estimatedDays", "days", "duration", "estimated_days", "time", "day"]) ?? 2;
    let resources = normalizeResources(n["resources"] ?? n["links"] ?? n["refs"] ?? n["materials"]);
    if (resources.length < 1) {
      resources = [
        { title: `${label} 延伸阅读`, url: "https://example.com", type: "article" },
        { title: `${label} 视频/课程`, url: "https://example.com", type: "video" }
      ];
    }
    nodes.push({ label, description, estimatedDays, resources });
  }
  return nodes.length >= 1 ? nodes : null;
}

function demoNodes(topic: string, level: "beginner" | "intermediate" | "advanced"): AiNode[] {
  const base = [
    { label: "目标拆解与学习计划", description: "明确目标、输出可验证的里程碑与每周节奏，建立复盘机制。", estimatedDays: 1 },
    { label: "基础概念与术语", description: "掌握核心术语、常见误区与最小知识闭环，为后续实践打底。", estimatedDays: 2 },
    { label: "工具链与环境", description: "搭建开发/实验环境，熟悉常用库与调试方式，能稳定复现结果。", estimatedDays: 2 },
    { label: "关键方法一：入门实战", description: "用最小可行项目跑通完整流程，理解输入-处理-输出链路。", estimatedDays: 3 },
    { label: "关键方法二：进阶技巧", description: "学习常用策略与优化点，建立性能/效果的评估指标。", estimatedDays: 3 },
    { label: "数据与评估", description: "学会构造数据、选择指标、做对比实验，避免拍脑袋结论。", estimatedDays: 2 },
    { label: "系统化工程实践", description: "模块化、可复用、可测试；加入日志与错误处理，提升可靠性。", estimatedDays: 3 },
    { label: "案例复刻与迁移", description: "复刻一个经典案例并迁移到你的 topic 上，形成可讲述的作品。", estimatedDays: 3 },
    { label: "查漏补缺与知识网络", description: "梳理知识图谱，补齐短板，形成自己的学习笔记与模板。", estimatedDays: 2 },
    { label: "结业项目与展示", description: "产出一个可演示的项目：文档、截图/视频、指标与复盘。", estimatedDays: 4 }
  ];

  const levelHint =
    level === "beginner" ? "（入门）" : level === "intermediate" ? "（进阶）" : "（高级）";

  return base.map((n) => ({
    ...n,
    label: `${n.label}${levelHint}`,
    resources: [
      { title: `${topic} 官方文档/教程`, url: "https://example.com", type: "article" },
      { title: `${topic} 入门视频/课程`, url: "https://example.com", type: "video" }
    ]
  }));
}

async function createRoadmapFromNodes(args: {
  userId: string;
  title: string;
  description: string | null;
  nodes: AiNode[];
}) {
  const positions = computePositions(args.nodes.length);
  return prisma.roadmap.create({
    data: {
      userId: args.userId,
      title: args.title,
      description: args.description,
      nodes: {
        create: args.nodes.map((n, i) => {
          const resources = localizeChineseResources((Array.isArray(n.resources) ? n.resources : []).slice(0, 3), {
            roadmapTitle: args.title,
            nodeLabel: n.label
          });

          return {
            label: String(n.label ?? `Step ${i + 1}`),
            description: typeof n.description === "string" ? n.description : null,
            status: "pending",
            positionX: positions[i]!.x,
            positionY: positions[i]!.y,
            resources: {
              create: resources.map((r) => ({
                title: String(r.title ?? "Resource"),
                url: String(r.url ?? ""),
                type: r.type === "video" || r.type === "article" || r.type === "book" ? r.type : "article"
              }))
            }
          };
        })
      }
    },
    include: { nodes: { include: { resources: true } } }
  });
}

const ChatSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() })).min(1).max(20)
});

router.post("/chat", async (req: AuthedRequest, res) => {
  const parsed = ChatSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    return res.json({ reply: "AI 助手暂不可用（未配置 DEEPSEEK_API_KEY）。不过你可以继续使用平台的其他功能学习！" });
  }

  const baseURL = (process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com").replace(/\/+$/, "");
  const model = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
  const systemPrompt = "你是ScholarFlow平台的AI学习助手，专注于帮助编程初学者解决学习问题。回答要简洁清晰，代码要有注释，鼓励用户坚持学习。用中文回答。";

  try {
    const dsRes = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        max_tokens: 2048,
        messages: [
          { role: "system", content: systemPrompt },
          ...parsed.data.messages.slice(-10)
        ]
      })
    });
    const data = (await dsRes.json()) as { choices?: Array<{ message?: { content?: string } }>; error?: { message?: string } };
    if (!dsRes.ok) throw new Error(data?.error?.message ?? `HTTP ${dsRes.status}`);
    const reply = data.choices?.[0]?.message?.content ?? "抱歉，我暂时无法回答这个问题。";
    res.json({ reply });
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err);
    console.error("AI chat error:", detail);
    res.json({ reply: "⚠️ AI 服务暂时不可用，请稍后重试。" });
  }
});

router.post("/generate", async (req: AuthedRequest, res) => {
  const parsed = GenerateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const userId = req.user!.userId;
  const { topic, level, context } = parsed.data;

  console.log("API KEY:", process.env.DEEPSEEK_API_KEY ? "已配置" : "未配置");

  // Count usage for both real + demo generations.
  await prisma.user.update({ where: { id: userId }, data: { aiUsage: { increment: 1 } } }).catch(() => {});

  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    const roadmap = await createRoadmapFromNodes({
      userId,
      title: `${topic} 学习路径（Demo）`,
      description: "未配置 DEEPSEEK_API_KEY，已生成内置 Demo 学习路径。",
      nodes: demoNodes(topic, level)
    });
    return res.status(201).json(roadmap);
  }

  const baseURL = (process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com").replace(/\/+$/, "");
  const model = process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
  const system = `你是学习规划专家。用户会发 JSON：{"topic":"学习目标","level":"beginner|intermediate|advanced","context":"补充背景(可选)"}。
你必须只输出一个 JSON 对象（不要 markdown 代码块、不要任何解释文字），格式如下：
{
  "title": "整条路径的标题（简短）",
  "description": "整体说明（可选，一两句话）",
  "nodes": [
    {
      "label": "节点标题",
      "description": "该节点要学什么，100字以内",
      "estimatedDays": 2,
      "resources": [
        { "title": "资源名称", "url": "https://...", "type": "article" }
      ]
    }
  ]
}
要求：nodes 数组长度 8～12；每个节点 2～3 个 resources；type 只能是 article | video | book；estimatedDays 为正整数。`;

  const generationSystem = `You are a learning roadmap planner.
The user will send a JSON object like:
{"topic":"learning goal","level":"beginner|intermediate|advanced","context":"extra background"}

You must reply with exactly one JSON object and nothing else.
No markdown fences. No explanation text.

Output schema:
{
  "title": "short roadmap title in Chinese",
  "description": "one or two sentences in Chinese",
  "nodes": [
    {
      "label": "node title in Chinese",
      "description": "what to learn in this stage, within 100 Chinese characters",
      "estimatedDays": 2,
      "resources": [
        { "title": "resource title in Chinese", "url": "https://...", "type": "article" }
      ]
    }
  ]
}

Rules:
- nodes length must be between 8 and 12.
- each node must have 2 to 3 resources.
- resource.type must be one of: article, video, book.
- estimatedDays must be a positive integer.
- resource.title must be Chinese.
- resource.url must prioritize Chinese websites that are easy for users in China to open.
- video resources should prefer bilibili.com.
- article resources should prefer zhihu.com, juejin.cn, csdn.net, or Chinese developer cloud/community sites.
- do not use YouTube, Medium, Coursera, Kaggle English docs, or personal blogs unless there is a Chinese mirror on a Chinese site.
- keep the roadmap practical and sequential for the user's level.`;

  let text = "";
  try {
    const dsRes = await fetch(`${baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 4096,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: generationSystem },
          { role: "user", content: JSON.stringify({ topic, level, context: context ?? "" }) }
        ]
      })
    });
    const data = (await dsRes.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
      error?: { message?: string };
    };
    console.log("DeepSeek响应:", JSON.stringify(data));

    if (!dsRes.ok) {
      throw new Error(data?.error?.message ?? `HTTP ${dsRes.status}`);
    }
    text = data.choices?.[0]?.message?.content ?? "";
  } catch (err) {
    console.error("DeepSeek调用异常:", err);
    const roadmap = await createRoadmapFromNodes({
      userId,
      title: `${topic} 学习路径（Demo）`,
      description: "DeepSeek 调用失败，已生成内置 Demo 学习路径。",
      nodes: demoNodes(topic, level)
    });
    return res.status(201).json(roadmap);
  }

  let json: any;
  try {
    json = safeJsonParse(text);
  } catch {
    const roadmap = await createRoadmapFromNodes({
      userId,
      title: `${topic} 学习路径（Demo）`,
      description: "AI 返回 JSON 解析失败，已生成内置 Demo 学习路径。",
      nodes: demoNodes(topic, level)
    });
    return res.status(201).json(roadmap);
  }

  const nodes = normalizeAiNodes(json);
  if (!nodes) {
    console.warn(
      "AI 返回结构无法识别为节点列表，顶层 keys:",
      json && typeof json === "object" ? Object.keys(json as object) : typeof json
    );
    const roadmap = await createRoadmapFromNodes({
      userId,
      title: `${topic} 学习路径（Demo）`,
      description: "AI 返回结构不符合预期，已生成内置 Demo 学习路径。",
      nodes: demoNodes(topic, level)
    });
    return res.status(201).json(roadmap);
  }

  const title = typeof json?.title === "string" ? json.title : `${topic} 学习路径 (${level})`;
  const description = typeof json?.description === "string" ? json.description : null;

  const roadmap = await createRoadmapFromNodes({ userId, title, description, nodes });

  res.status(201).json(roadmap);
});

export default router;
