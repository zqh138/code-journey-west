import { Router } from "express";
import { z } from "zod";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

const categoryEnum = z.enum(["question", "share", "discuss", "bug", "pinned"]);
const sortEnum = z.enum(["latest", "hot", "comments"]);

function parseTags(raw: string | null | undefined) {
  if (!raw) return [] as string[];
  try {
    const x = JSON.parse(raw);
    return Array.isArray(x) ? x.map((v) => String(v)) : [];
  } catch {
    return [];
  }
}

router.get("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const parsed = z
    .object({
      category: categoryEnum.optional(),
      tag: z.string().trim().min(1).optional(),
      page: z.coerce.number().int().min(1).optional(),
      sort: sortEnum.optional()
    })
    .safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ message: "Invalid query", issues: parsed.error.issues });

  const page = parsed.data.page ?? 1;
  const pageSize = 10;
  const sort = parsed.data.sort ?? "latest";

  const where = {
    ...(parsed.data.category === "pinned"
      ? { isPinned: true }
      : parsed.data.category
      ? { category: parsed.data.category }
      : {}),
    ...(parsed.data.tag ? { tags: { contains: parsed.data.tag } } : {})
  };

  const rows = await prisma.post.findMany({
    where,
    include: {
      user: { select: { id: true, name: true } },
      likes: { select: { userId: true } },
      comments: { select: { id: true } }
    },
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }]
  });

  const scored = rows.map((r) => {
    const likeCount = r.likes.length;
    const commentCount = r.comments.length;
    const score = r.views + likeCount * 3 + commentCount * 2;
    return {
      id: r.id,
      title: r.title,
      content: r.content,
      category: r.category,
      tags: parseTags(r.tags),
      views: r.views,
      isPinned: r.isPinned,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      author: { id: r.user.id, name: r.user.name },
      likeCount,
      commentCount,
      likedByMe: r.likes.some((l) => l.userId === userId),
      score
    };
  });

  const sorted = [...scored].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    if (sort === "hot") return b.score - a.score || +new Date(b.createdAt) - +new Date(a.createdAt);
    if (sort === "comments") return b.commentCount - a.commentCount || +new Date(b.createdAt) - +new Date(a.createdAt);
    return +new Date(b.createdAt) - +new Date(a.createdAt);
  });

  const total = sorted.length;
  const start = (page - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);
  const hasMore = start + pageSize < total;

  const [totalUsers, todayPosts, activeUsersRaw] = await Promise.all([
    prisma.user.count(),
    prisma.post.count({
      where: { createdAt: { gte: new Date(new Date().toDateString()) } }
    }),
    prisma.post.groupBy({
      by: ["userId"],
      _count: { _all: true },
      orderBy: { _count: { userId: "desc" } },
      take: 5
    })
  ]);

  const activeUsers = await Promise.all(
    activeUsersRaw.map(async (x) => {
      const u = await prisma.user.findUnique({ where: { id: x.userId }, select: { id: true, name: true } });
      return { id: u?.id ?? x.userId, name: u?.name ?? "Unknown", postCount: x._count._all };
    })
  );

  const tagFreq = new Map<string, number>();
  for (const p of scored) {
    for (const t of p.tags) tagFreq.set(t, (tagFreq.get(t) ?? 0) + 1);
  }
  const hotTags = Array.from(tagFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([tag, count]) => ({ tag, count }));

  res.json({
    page,
    pageSize,
    total,
    hasMore,
    items,
    meta: {
      totalPosts: await prisma.post.count(),
      totalUsers,
      todayPosts,
      hotTags,
      activeUsers
    }
  });
});

const PostCreateSchema = z.object({
  title: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1),
  category: z.enum(["question", "share", "discuss", "bug"]),
  tags: z.array(z.string().trim().min(1)).max(5)
});

router.post("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const parsed = PostCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const post = await prisma.post.create({
    data: {
      userId,
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category,
      tags: JSON.stringify(parsed.data.tags)
    }
  });
  res.status(201).json(post);
});

router.get("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true } },
      likes: { select: { userId: true } }
    }
  });
  if (!post) return res.status(404).json({ message: "Post not found" });

  await prisma.post.update({ where: { id }, data: { views: { increment: 1 } } }).catch(() => {});

  const comments = await prisma.comment.findMany({
    where: { postId: id },
    include: {
      user: { select: { id: true, name: true } },
      likes: { select: { userId: true } }
    },
    orderBy: { createdAt: "asc" }
  });

  const top = comments
    .filter((c) => !c.parentId)
    .map((c) => ({
      id: c.id,
      content: c.content,
      userId: c.userId,
      user: c.user,
      parentId: c.parentId,
      createdAt: c.createdAt,
      likeCount: c.likes.length,
      likedByMe: c.likes.some((l) => l.userId === userId),
      replies: comments
        .filter((x) => x.parentId === c.id)
        .map((r) => ({
          id: r.id,
          content: r.content,
          userId: r.userId,
          user: r.user,
          parentId: r.parentId,
          createdAt: r.createdAt,
          likeCount: r.likes.length,
          likedByMe: r.likes.some((l) => l.userId === userId)
        }))
    }));

  res.json({
    id: post.id,
    title: post.title,
    content: post.content,
    category: post.category,
    tags: parseTags(post.tags),
    views: post.views + 1,
    isPinned: post.isPinned,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.user,
    likeCount: post.likes.length,
    likedByMe: post.likes.some((l) => l.userId === userId),
    comments: top
  });
});

router.put("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = PostCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const old = await prisma.post.findUnique({ where: { id }, select: { userId: true } });
  if (!old) return res.status(404).json({ message: "Post not found" });
  if (old.userId !== userId) return res.status(403).json({ message: "Only author can edit post" });

  const updated = await prisma.post.update({
    where: { id },
    data: {
      title: parsed.data.title,
      content: parsed.data.content,
      category: parsed.data.category,
      tags: JSON.stringify(parsed.data.tags)
    }
  });
  res.json(updated);
});

router.delete("/:id", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const old = await prisma.post.findUnique({ where: { id }, select: { userId: true } });
  if (!old) return res.status(404).json({ message: "Post not found" });
  if (old.userId !== userId) return res.status(403).json({ message: "Only author can delete post" });
  await prisma.post.delete({ where: { id } });
  res.status(204).send();
});

router.post("/:id/like", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const post = await prisma.post.findUnique({ where: { id }, select: { id: true } });
  if (!post) return res.status(404).json({ message: "Post not found" });

  const old = await prisma.postLike.findUnique({ where: { userId_postId: { userId, postId: id } } });
  if (old) {
    await prisma.postLike.delete({ where: { userId_postId: { userId, postId: id } } });
  } else {
    await prisma.postLike.create({ data: { userId, postId: id } });
  }
  const likeCount = await prisma.postLike.count({ where: { postId: id } });
  res.json({ liked: !old, likeCount });
});

router.get("/:id/comments", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const post = await prisma.post.findUnique({ where: { id }, select: { id: true } });
  if (!post) return res.status(404).json({ message: "Post not found" });

  const comments = await prisma.comment.findMany({
    where: { postId: id },
    include: {
      user: { select: { id: true, name: true } },
      likes: { select: { userId: true } }
    },
    orderBy: { createdAt: "asc" }
  });
  res.json(
    comments.map((c) => ({
      id: c.id,
      content: c.content,
      userId: c.userId,
      user: c.user,
      postId: c.postId,
      parentId: c.parentId,
      createdAt: c.createdAt,
      likeCount: c.likes.length,
      likedByMe: c.likes.some((l) => l.userId === userId)
    }))
  );
});

const CommentCreateSchema = z.object({
  content: z.string().trim().min(1),
  parentId: z.string().optional().nullable()
});

router.post("/:id/comments", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;
  const { id } = req.params;
  const parsed = CommentCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload", issues: parsed.error.issues });

  const post = await prisma.post.findUnique({ where: { id }, select: { id: true } });
  if (!post) return res.status(404).json({ message: "Post not found" });

  let parentId: string | null = parsed.data.parentId ?? null;
  if (parentId) {
    const parent = await prisma.comment.findUnique({ where: { id: parentId }, select: { id: true, postId: true, parentId: true } });
    if (!parent || parent.postId !== id) return res.status(400).json({ message: "Invalid parent comment" });
    // 最多两层：回复楼中楼时挂到顶层评论
    if (parent.parentId) parentId = parent.parentId;
  }

  const c = await prisma.comment.create({
    data: { userId, postId: id, content: parsed.data.content, parentId },
    include: { user: { select: { id: true, name: true } } }
  });
  res.status(201).json({
    id: c.id,
    content: c.content,
    userId: c.userId,
    user: c.user,
    postId: c.postId,
    parentId: c.parentId,
    createdAt: c.createdAt,
    likeCount: 0,
    likedByMe: false
  });
});

export default router;

