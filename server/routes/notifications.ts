import { Router } from "express";
import { prisma } from "../src/lib/prisma.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import type { AuthedRequest } from "../src/types.js";

const router = Router();
router.use(authMiddleware);

router.get("/", async (req: AuthedRequest, res) => {
  const userId = req.user!.userId;

  const myPostIds = await prisma.post.findMany({ where: { userId }, select: { id: true, title: true } });
  const myPostMap = new Map(myPostIds.map((p) => [p.id, p.title]));
  const postIds = myPostIds.map((x) => x.id);

  const myCommentIds = await prisma.comment.findMany({ where: { userId }, select: { id: true, postId: true } });
  const myCommentSet = new Set(myCommentIds.map((c) => c.id));

  const [onMyPost, replyMyComment] = await Promise.all([
    postIds.length
      ? prisma.comment.findMany({
          where: { postId: { in: postIds }, userId: { not: userId } },
          include: { user: { select: { name: true } }, post: { select: { id: true, title: true } } },
          orderBy: { createdAt: "desc" },
          take: 20
        })
      : [],
    prisma.comment.findMany({
      where: { parentId: { in: Array.from(myCommentSet) }, userId: { not: userId } },
      include: { user: { select: { name: true } }, post: { select: { id: true, title: true } } },
      orderBy: { createdAt: "desc" },
      take: 20
    })
  ]);

  const items = [
    ...onMyPost.map((c) => ({
      id: `post-${c.id}`,
      type: "post_reply",
      actorName: c.user.name,
      postId: c.post.id,
      postTitle: c.post.title,
      commentId: c.id,
      createdAt: c.createdAt
    })),
    ...replyMyComment.map((c) => ({
      id: `comment-${c.id}`,
      type: "comment_reply",
      actorName: c.user.name,
      postId: c.post.id,
      postTitle: c.post.title,
      commentId: c.id,
      createdAt: c.createdAt
    }))
  ]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 20);

  res.json({ items, latestAt: items[0]?.createdAt ?? null });
});

export default router;

