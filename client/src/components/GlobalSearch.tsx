import { useState, useEffect, useRef, useCallback, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useSearch } from "../hooks/useSearch";

type ResultItem = { id: string; title: string; to: string; category: string; sub?: string };

export default function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const nav = useNavigate();
  const search = useSearch(q, open && q.length > 0);

  useEffect(() => {
    if (open) {
      setQ("");
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const items: ResultItem[] = [];
  if (search.data) {
    const d = search.data;
    d.roadmaps.items.forEach(r => items.push({ id: r.id, title: r.title, to: `/roadmaps/${r.id}`, category: "📚 学习路径", sub: `${r.nodeCount} 节点` }));
    d.questions.items.forEach(r => items.push({ id: r.id, title: r.title, to: `/practice/${r.id}`, category: "🎯 刷题题目", sub: `${r.difficulty} · ${r.language}` }));
    d.projects.items.forEach(r => items.push({ id: r.id, title: r.title, to: `/projects/${r.id}`, category: "🚀 实战项目", sub: `${r.difficulty} · ${r.language}` }));
    d.posts.items.forEach(r => items.push({ id: r.id, title: r.title, to: `/forum/${r.id}`, category: "💬 论坛帖子", sub: r.userName }));
  }

  const go = useCallback((to: string) => {
    onClose();
    nav(to);
  }, [nav, onClose]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") { onClose(); return; }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (items.length === 0) return;
      setSelected(s => Math.min(s + 1, items.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (items.length === 0) return;
      setSelected(s => Math.max(s - 1, 0));
    }
    if (e.key === "Enter" && items[selected]) { go(items[selected].to); }
  };

  if (!open) return null;

  const totals = search.data ? {
    roadmaps: search.data.roadmaps.total,
    questions: search.data.questions.total,
    projects: search.data.projects.total,
    posts: search.data.posts.total
  } : null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      paddingTop: "15vh"
    }} onClick={onClose}>
      <div style={{
        width: 600, maxHeight: "60vh",
        background: "white", borderRadius: 16,
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        overflow: "hidden", display: "flex", flexDirection: "column"
      }} onClick={e => e.stopPropagation()}>
        {/* Input */}
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 20, color: "#9ca3af" }}>🔍</span>
          <input
            ref={inputRef}
            value={q}
            onChange={e => { setQ(e.target.value); setSelected(0); }}
            onKeyDown={handleKeyDown}
            placeholder="搜索路径、题目、项目、帖子..."
            style={{
              flex: 1, border: "none", outline: "none", fontSize: 16,
              color: "#111827", background: "transparent"
            }}
          />
          <kbd style={{
            padding: "2px 8px", borderRadius: 4, border: "1px solid #d1d5db",
            fontSize: 12, color: "#6b7280", background: "#f3f4f6"
          }}>Esc</kbd>
        </div>

        {/* Results */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {q.length > 0 && items.length === 0 && !search.isLoading && (
            <div style={{ padding: "32px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 14, color: "#6b7280" }}>没有找到"{q}"相关内容</div>
              <button
                onClick={() => { onClose(); nav(`/dashboard?createTopic=${encodeURIComponent(q)}`); }}
                style={{
                  marginTop: 12, padding: "8px 16px", borderRadius: 8,
                  background: "#4338ca", color: "white", border: "none",
                  cursor: "pointer", fontSize: 13
                }}
              >试试 AI 生成一条学习路径？</button>
            </div>
          )}

          {items.map((item, i) => {
            const showCat = i === 0 || items[i - 1]?.category !== item.category;
            return (
              <div key={`${item.category}-${item.id}`}>
                {showCat && (
                  <div style={{ padding: "8px 20px 4px", fontSize: 12, fontWeight: 600, color: "#6b7280" }}>
                    {item.category}
                    {totals && (
                      <span style={{ fontWeight: 400, marginLeft: 6 }}>
                        ({item.category.includes("路径") ? totals.roadmaps : item.category.includes("题目") ? totals.questions : item.category.includes("项目") ? totals.projects : totals.posts} 个结果)
                      </span>
                    )}
                  </div>
                )}
                <div
                  onClick={() => go(item.to)}
                  style={{
                    padding: "8px 20px", cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "space-between",
                    background: i === selected ? "#f3f4f6" : "transparent",
                    transition: "background 0.1s"
                  }}
                  onMouseEnter={() => setSelected(i)}
                >
                  <div style={{ fontSize: 14, color: "#111827", fontWeight: 500 }}>{item.title}</div>
                  {item.sub && <div style={{ fontSize: 12, color: "#9ca3af" }}>{item.sub}</div>}
                </div>
              </div>
            );
          })}

          {search.isLoading && (
            <div style={{ padding: "20px", textAlign: "center", color: "#9ca3af", fontSize: 14 }}>搜索中...</div>
          )}
        </div>
      </div>
    </div>
  );
}
