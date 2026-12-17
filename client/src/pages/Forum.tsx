import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import Navbar from "../components/Navbar";
import ForumComposerModal from "../components/ForumComposerModal";
import { ForumSort, useCreatePost, useForumPosts } from "../hooks/useForum";

const categories = [
  { id: "all", label: "🔥 全部帖子" },
  { id: "question", label: "❓ 提问求助" },
  { id: "share", label: "💡 经验分享" },
  { id: "discuss", label: "💬 学习讨论" },
  { id: "bug", label: "🐛 Bug 求助" },
  { id: "pinned", label: "📢 公告置顶" }
] as const;

const tags = ["Python", "JavaScript", "Java", "Go", "前端", "后端", "算法"];

export default function Forum() {
  const [open, setOpen] = useState(false);
  const createPost = useCreatePost();
  const [category, setCategory] = useState<(typeof categories)[number]["id"]>("all");
  const [tag, setTag] = useState<string>("");
  const [sort, setSort] = useState<ForumSort>("latest");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<any[]>([]);

  const query = useMemo(
    () => ({
      category: category === "all" ? undefined : category,
      tag: tag || undefined,
      page,
      sort
    }),
    [category, tag, page, sort]
  );
  const q = useForumPosts(query);

  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [category, tag, sort]);

  useEffect(() => {
    if (!q.data) return;
    setItems((prev) => (page === 1 ? q.data.items : [...prev, ...q.data.items]));
  }, [q.data, page]);

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10 space-y-4">
        <div className="glass rounded-2xl p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-3xl font-black">社区论坛</div>
            <div className="text-white/70 mt-1">与同学交流，共同进步</div>
          </div>
          <button className="btn-primary text-lg px-5" onClick={() => setOpen(true)}>
            发布帖子
          </button>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <aside className="col-span-12 lg:col-span-2">
            <div className="glass rounded-2xl p-2 sticky top-5">
              {categories.map((c) => (
                <button
                  key={c.id}
                  className={["w-full text-left rounded-xl px-3 py-2 text-sm transition", c.id === category ? "bg-brand-500/20 border border-brand-400/30" : "hover:bg-white/10"].join(" ")}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </aside>

          <section className="col-span-12 lg:col-span-7 space-y-3">
            <div className="glass rounded-2xl p-3 flex flex-wrap items-center gap-2">
              <select className="input max-w-[180px]" value={tag} onChange={(e) => setTag(e.target.value)}>
                <option value="">标签：全部</option>
                {tags.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select className="input max-w-[180px]" value={sort} onChange={(e) => setSort(e.target.value as ForumSort)}>
                <option value="latest">最新</option>
                <option value="hot">最热</option>
                <option value="comments">最多评论</option>
              </select>
            </div>

            {q.isLoading && page === 1 ? <div className="glass rounded-2xl p-5">加载中...</div> : null}
            {q.isError ? <div className="glass rounded-2xl p-5 text-red-200">帖子加载失败</div> : null}

            {items.map((p) => (
              <article key={p.id} className="forum-post-card glass rounded-2xl p-4 relative">
                <div className="absolute left-0 top-4 bottom-4 w-[3px] rounded-r bg-transparent forum-post-bar" />
                <div className="grid grid-cols-[84px_1fr_auto] gap-3 items-start">
                  <div className="text-center">
                    <button
                      className={["mx-auto rounded-xl px-3 py-2", p.likedByMe ? "bg-red-500/20 text-red-200" : "bg-white/5"].join(" ")}
                      onClick={async () => {
                        const r = await api.post<{ liked: boolean; likeCount: number }>(`/api/posts/${p.id}/like`);
                        setItems((prev) =>
                          prev.map((it) => (it.id === p.id ? { ...it, likedByMe: r.data.liked, likeCount: r.data.likeCount } : it))
                        );
                      }}
                    >
                      <div className="text-2xl leading-none">{p.likeCount}</div>
                      <div className="text-sm mt-1">❤️</div>
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={[
                          "rounded-full px-2 py-1 text-xs border",
                          p.category === "question"
                            ? "bg-red-500/15 text-red-200 border-red-400/25"
                            : p.category === "share"
                            ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/25"
                            : p.category === "discuss"
                            ? "bg-sky-500/15 text-sky-200 border-sky-400/25"
                            : "bg-orange-500/15 text-orange-200 border-orange-400/25"
                        ].join(" ")}
                      >
                        {p.category}
                      </span>
                      <Link to={`/forum/${p.id}`} className="font-bold text-lg hover:text-brand-300 transition">
                        {p.title}
                      </Link>
                    </div>
                    <div className="mt-2 text-white/70 line-clamp-2">{p.content}</div>
                    <div className="mt-2 text-xs text-white/55 flex flex-wrap items-center gap-3">
                      <span>{p.author.name}</span>
                      <span>{new Date(p.createdAt).toLocaleString()}</span>
                      <span>💬 {p.commentCount}</span>
                      <span>👁 {p.views}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {p.tags.map((t: string) => (
                        <span key={t} className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-xs text-white/70">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>{p.isPinned ? <span className="text-xl">📌</span> : null}</div>
                </div>
              </article>
            ))}

            {q.data?.hasMore ? (
              <button className="btn-ghost w-full" onClick={() => setPage((x) => x + 1)}>
                加载更多
              </button>
            ) : null}
          </section>

          <aside className="col-span-12 lg:col-span-3 space-y-3">
            <div className="glass rounded-2xl p-4">
              <div className="text-sm text-white/60">社区统计</div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-xl font-bold">{q.data?.meta.totalPosts ?? 0}</div>
                  <div className="text-xs text-white/50">总帖子</div>
                </div>
                <div>
                  <div className="text-xl font-bold">{q.data?.meta.totalUsers ?? 0}</div>
                  <div className="text-xs text-white/50">总用户</div>
                </div>
                <div>
                  <div className="text-xl font-bold">{q.data?.meta.todayPosts ?? 0}</div>
                  <div className="text-xs text-white/50">今日新帖</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-4">
              <div className="text-sm text-white/60 mb-2">热门标签</div>
              <div className="flex flex-wrap gap-2">
                {(q.data?.meta.hotTags ?? []).map((x) => (
                  <button
                    key={x.tag}
                    onClick={() => setTag(x.tag)}
                    className="rounded-full border border-white/15 bg-white/5 px-2 py-1"
                    style={{ fontSize: `${Math.min(12 + x.count * 1.2, 18)}px` }}
                  >
                    {x.tag}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-4">
              <div className="text-sm text-white/60 mb-2">活跃用户榜</div>
              <div className="space-y-2">
                {(q.data?.meta.activeUsers ?? []).map((u, i) => (
                  <div key={u.id} className="flex items-center justify-between text-sm">
                    <div>
                      {i + 1}. {u.name}
                    </div>
                    <div className="text-white/60">{u.postCount} 帖</div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      <ForumComposerModal
        open={open}
        busy={createPost.isPending}
        onClose={() => setOpen(false)}
        onSubmit={async (payload) => {
          await createPost.mutateAsync(payload);
          setOpen(false);
          setPage(1);
          setItems([]);
          await q.refetch();
        }}
      />
    </div>
  );
}

