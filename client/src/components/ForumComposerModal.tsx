import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import type { ForumCategory } from "../hooks/useForum";

type Props = {
  open: boolean;
  busy?: boolean;
  onClose: () => void;
  onSubmit: (payload: { title: string; category: ForumCategory; tags: string[]; content: string }) => Promise<void>;
};

const allTags = ["Python", "JavaScript", "Java", "Go", "前端", "后端", "算法"];

export default function ForumComposerModal({ open, busy, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ForumCategory>("question");
  const [tags, setTags] = useState<string[]>([]);
  const [content, setContent] = useState("");

  const canSubmit = useMemo(() => title.trim() && content.trim() && tags.length <= 5 && !busy, [title, content, tags.length, busy]);

  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  if (!open) return null;

  function toggleTag(tag: string) {
    setTags((prev) => {
      if (prev.includes(tag)) return prev.filter((x) => x !== tag);
      if (prev.length >= 5) return prev;
      return [...prev, tag];
    });
  }

  function addSnippet(snippet: string) {
    setContent((s) => `${s}${s ? "\n" : ""}${snippet}`);
  }

  return createPortal(
    <div className="forum-composer-modal" role="dialog" aria-modal="true">
      <div className="forum-composer-modal__backdrop" onClick={onClose} />
      <div className="forum-composer-modal__viewport">
        <div className="forum-composer-modal__panel glass rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div className="text-2xl font-bold">发布帖子</div>
            <button className="btn-ghost" onClick={onClose} disabled={busy}>
              关闭
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3">
            <input className="input" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} placeholder="标题（最多100字）" />

            <div className="flex flex-wrap gap-2">
              {[
                { v: "question", label: "提问" },
                { v: "share", label: "分享" },
                { v: "discuss", label: "讨论" },
                { v: "bug", label: "Bug" }
              ].map((x) => (
                <button key={x.v} className={category === x.v ? "btn-primary" : "btn-ghost"} onClick={() => setCategory(x.v as ForumCategory)} type="button">
                  {x.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {allTags.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={tags.includes(t) ? "btn-primary" : "btn-ghost"}
                  onClick={() => toggleTag(t)}
                >
                  {t}
                </button>
              ))}
              <span className="text-xs text-white/60 self-center">{tags.length}/5</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="btn-ghost" type="button" onClick={() => addSnippet("**加粗文本**")}>
                加粗
              </button>
              <button className="btn-ghost" type="button" onClick={() => addSnippet("*斜体文本*")}>
                斜体
              </button>
              <button className="btn-ghost" type="button" onClick={() => addSnippet("`代码行`")}>
                代码行
              </button>
              <button className="btn-ghost" type="button" onClick={() => addSnippet("```ts\nconsole.log('hello')\n```")}>
                代码块
              </button>
              <button className="btn-ghost" type="button" onClick={() => addSnippet("[链接标题](https://example.com)")}>
                链接
              </button>
            </div>
          </div>

          <div className="forum-composer-modal__editor-grid">
            <div className="forum-composer-modal__editor-pane">
              <div className="forum-composer-modal__pane-title">编辑内容</div>
              <textarea
                className="input forum-composer-modal__textarea font-mono text-sm"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="支持 Markdown..."
              />
            </div>
            <div className="forum-composer-modal__editor-pane">
              <div className="forum-composer-modal__pane-title">实时预览</div>
              <div className="forum-composer-modal__preview rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 forum-markdown">
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{content || "_实时预览_"}</ReactMarkdown>
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button className="btn-ghost" onClick={onClose} disabled={busy}>
              取消
            </button>
            <button
              className="btn-primary"
              disabled={!canSubmit}
              onClick={async () => {
                await onSubmit({ title: title.trim(), category, tags, content: content.trim() });
                setTitle("");
                setTags([]);
                setContent("");
              }}
            >
              {busy ? "发布中..." : "发布"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

