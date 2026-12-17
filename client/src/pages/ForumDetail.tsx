import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import Navbar from "../components/Navbar";
import { useAuth } from "../hooks/useAuth";
import { useCreateComment, useDeleteComment, useDeletePost, useForumPostDetail, useLikeComment, useLikePost, useUpdatePost } from "../hooks/useForum";

export default function ForumDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const post = useForumPostDetail(id);
  const likePost = useLikePost(id);
  const updatePost = useUpdatePost(id);
  const removePost = useDeletePost(id);
  const createComment = useCreateComment(id);
  const deleteComment = useDeleteComment(id);
  const likeComment = useLikeComment(id);

  const [content, setContent] = useState("");
  const [replyTarget, setReplyTarget] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [likePop, setLikePop] = useState(false);
  const [fav, setFav] = useState(() => localStorage.getItem(`sf_forum_fav_${id}`) === "1");

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10">
        <div className="mb-3">
          <Link to="/forum" className="text-sm text-white/70 hover:text-white">
            ← 返回论坛
          </Link>
        </div>

        {post.isLoading ? <div className="glass rounded-2xl p-5">加载中...</div> : null}
        {post.isError ? <div className="glass rounded-2xl p-5 text-red-200">加载失败</div> : null}

        {post.data ? (
          <div className="space-y-4">
            <div className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex rounded-full border border-white/15 bg-white/5 px-2 py-1 text-xs">{post.data.category}</div>
                  <h1 className="mt-3 text-3xl font-black">{post.data.title}</h1>
                  <div className="mt-2 text-sm text-white/60">
                    {post.data.author.name} · {new Date(post.data.createdAt).toLocaleString()}
                  </div>
                </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      className={["btn-ghost like-heart", post.data.likedByMe ? "text-red-300" : ""].join(" ")}
                      onClick={async () => {
                        await likePost.mutateAsync();
                        setLikePop(true);
                        setTimeout(() => setLikePop(false), 500);
                      }}
                    >
                      ❤️ {post.data.likeCount}
                    </button>
                    {post.data.author.id === user?.id ? (
                      <div className="flex gap-2">
                        <button
                          className="btn-ghost text-sm"
                          onClick={async () => {
                            const title = window.prompt("编辑标题", post.data?.title ?? "");
                            if (!title) return;
                            const content = window.prompt("编辑内容", post.data?.content ?? "");
                            if (!content) return;
                            await updatePost.mutateAsync({
                              title: title.trim(),
                              content: content.trim(),
                              category: post.data!.category,
                              tags: post.data!.tags
                            });
                          }}
                        >
                          编辑
                        </button>
                        <button
                          className="btn-ghost text-sm text-red-200"
                          onClick={async () => {
                            if (!window.confirm("确认删除该帖子？")) return;
                            await removePost.mutateAsync();
                            nav("/forum");
                          }}
                        >
                          删除
                        </button>
                      </div>
                    ) : null}
                  </div>
              </div>

              <div className="mt-4 forum-markdown rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-[var(--text)]">
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{post.data.content}</ReactMarkdown>
              </div>

              <div className="mt-3 flex items-center justify-between text-sm text-white/65">
                <div>👁 {post.data.views}</div>
                <div className="flex gap-2">
                  <button
                    className={["btn-ghost", post.data.likedByMe ? "text-red-300" : ""].join(" ")}
                    onClick={async () => {
                      await likePost.mutateAsync();
                      setLikePop(true);
                      setTimeout(() => setLikePop(false), 500);
                    }}
                  >
                    ❤️ 点赞
                  </button>
                  <button
                    className="btn-ghost"
                    onClick={() => {
                      const next = !fav;
                      setFav(next);
                      localStorage.setItem(`sf_forum_fav_${id}`, next ? "1" : "0");
                    }}
                  >
                    {fav ? "⭐ 已收藏" : "☆ 收藏"}
                  </button>
                  <button className="btn-ghost" onClick={() => navigator.clipboard.writeText(window.location.href)}>
                    分享链接
                  </button>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <div className="text-xl font-bold">评论（{post.data.comments.reduce((n, c) => n + 1 + (c.replies?.length ?? 0), 0)}）</div>

              <div className="mt-3 flex gap-2">
                <textarea
                  className="input flex-1 min-h-[84px]"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="说点什么..."
                />
                <button
                  className="btn-primary h-fit"
                  disabled={createComment.isPending || !content.trim()}
                  onClick={async () => {
                    await createComment.mutateAsync({ content: content.trim() });
                    setContent("");
                  }}
                >
                  发表评论
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {post.data.comments.map((c) => {
                  return (
                    <div key={c.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center justify-between text-sm">
                        <div className="font-semibold">
                          {c.user.name} {c.userId === post.data!.author.id ? <span className="ml-1 rounded bg-brand-500/25 px-1 text-xs">楼主</span> : null}
                        </div>
                        <div className="text-white/50">{new Date(c.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="mt-2 text-white/85">{c.content}</div>
                      <div className="mt-2 flex gap-2">
                        <button className="btn-ghost text-sm" onClick={() => likeComment.mutate(c.id)}>
                          ❤️ {c.likeCount}
                        </button>
                        <button className="btn-ghost text-sm" onClick={() => setReplyTarget(c.id)}>
                          回复
                        </button>
                        {c.userId === user?.id ? (
                          <button className="btn-ghost text-sm text-red-200" onClick={() => deleteComment.mutate(c.id)}>
                            删除
                          </button>
                        ) : null}
                      </div>

                      {replyTarget === c.id ? (
                        <div className="mt-2 flex gap-2">
                          <input
                            className="input flex-1"
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder="回复内容..."
                          />
                          <button
                            className="btn-primary"
                            onClick={async () => {
                              await createComment.mutateAsync({ content: replyContent.trim(), parentId: c.id });
                              setReplyContent("");
                              setReplyTarget(null);
                            }}
                          >
                            发送
                          </button>
                        </div>
                      ) : null}

                      {(c.replies ?? []).length ? (
                        <div className="mt-3 space-y-2 pl-4 border-l border-white/10">
                          {(c.replies ?? []).map((r) => {
                            return (
                              <div key={r.id} className="rounded-lg border border-white/10 bg-black/15 p-2">
                                <div className="text-xs text-white/50">
                                  {r.user.name} · {new Date(r.createdAt).toLocaleString()}
                                </div>
                                <div className="mt-1 text-sm text-white/85">{r.content}</div>
                                <div className="mt-1 flex gap-2">
                                  <button className="btn-ghost text-xs" onClick={() => likeComment.mutate(r.id)}>
                                    ❤️ {r.likeCount}
                                  </button>
                                  {r.userId === user?.id ? (
                                    <button className="btn-ghost text-xs text-red-200" onClick={() => deleteComment.mutate(r.id)}>
                                      删除
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {likePop ? <div className="forum-like-pop">+1</div> : null}
    </div>
  );
}

