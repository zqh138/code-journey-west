import { useState } from "react";
import Navbar from "../components/Navbar";
import { useSnippets, useCreateSnippet, useDeleteSnippet } from "../hooks/useSnippets";

const LANG_OPTIONS = ["all", "javascript", "python", "java", "go", "cpp", "html", "css", "typescript", "sql"];
const TAG_OPTIONS = ["算法", "数据结构", "Web", "工具函数", "数据库", "框架", "其他"];

export default function Snippets() {
  const [lang, setLang] = useState("all");
  const [tagFilter, setTagFilter] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newLang, setNewLang] = useState("javascript");
  const [newTags, setNewTags] = useState<string[]>([]);
  const [newDesc, setNewDesc] = useState("");

  const snippets = useSnippets({
    language: lang === "all" ? undefined : lang,
    tag: tagFilter || undefined,
    q: searchQ || undefined
  });
  const create = useCreateSnippet();
  const del = useDeleteSnippet();

  const handleCreate = () => {
    if (!newTitle.trim() || !newCode.trim()) return;
    create.mutate({
      title: newTitle.trim(),
      code: newCode,
      language: newLang,
      tags: newTags,
      description: newDesc || undefined,
      sourceType: "manual"
    }, {
      onSuccess: () => {
        setShowAdd(false);
        setNewTitle(""); setNewCode(""); setNewTags([]); setNewDesc("");
      }
    });
  };

  return (
    <div className="min-h-full sf-content-layer">
      <Navbar />
      <div className="px-6 pb-10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">📌 代码收藏库</div>
            <div className="text-sm" style={{ color: "#6b7280" }}>收藏的代码片段，随时查阅</div>
          </div>
          <button className="btn-primary" onClick={() => setShowAdd(true)}>+ 手动添加</button>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <input
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="搜索标题或代码..."
            className="input"
            style={{ flex: 1, minWidth: 200 }}
          />
          <select className="input" value={lang} onChange={e => setLang(e.target.value)}>
            {LANG_OPTIONS.map(l => <option key={l} value={l}>{l === "all" ? "全部语言" : l}</option>)}
          </select>
          <select className="input" value={tagFilter} onChange={e => setTagFilter(e.target.value)}>
            <option value="">全部标签</option>
            {TAG_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {snippets.isLoading && <div style={{ color: "#6b7280" }}>加载中...</div>}
        {(snippets.data ?? []).length === 0 && !snippets.isLoading && (
          <div className="glass rounded-2xl p-8" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>📌</div>
            <div style={{ fontWeight: 600 }}>暂无代码片段</div>
            <div style={{ color: "#6b7280", fontSize: 13, marginTop: 4 }}>点击右上角"手动添加"或在学习时收藏代码</div>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: 16 }}>
          {(snippets.data ?? []).map(s => (
            <div key={s.id} className="glass rounded-2xl p-4" style={{ cursor: "pointer" }} onClick={() => setExpanded(expanded === s.id ? null : s.id)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.title}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                    <span style={{ padding: "2px 8px", borderRadius: 6, background: "rgba(99,102,241,0.15)", fontSize: 11, color: "#6366f1" }}>{s.language}</span>
                    {s.tags.map(t => (
                      <span key={t} style={{ padding: "2px 8px", borderRadius: 6, background: "var(--bg2)", fontSize: 11, color: "#6b7280" }}>{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button onClick={e => { e.stopPropagation(); navigator.clipboard.writeText(s.code); }}
                    style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid var(--border)", background: "transparent", cursor: "pointer", fontSize: 12, color: "var(--text2)" }}>复制</button>
                  <button onClick={e => { e.stopPropagation(); del.mutate(s.id); }}
                    style={{ padding: "4px 8px", borderRadius: 6, border: "1px solid var(--border)", background: "transparent", cursor: "pointer", fontSize: 12, color: "#ef4444" }}>删除</button>
                </div>
              </div>
              <pre style={{
                marginTop: 8, padding: 12, background: "#1e1e2e", borderRadius: 8,
                fontSize: 12, fontFamily: "JetBrains Mono, monospace", color: "#cdd6f4",
                overflow: "hidden", maxHeight: expanded === s.id ? "none" : 100,
                whiteSpace: "pre-wrap", wordBreak: "break-all"
              }}>{s.code}</pre>
              {s.description && <div style={{ marginTop: 6, fontSize: 12, color: "#6b7280" }}>{s.description}</div>}
              {s.sourceType && <div style={{ marginTop: 4, fontSize: 11, color: "#9ca3af" }}>来源: {s.sourceType === "guide" ? "新手指南" : s.sourceType === "practice" ? "刷题" : s.sourceType === "project" ? "实战项目" : "手动添加"}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Add modal */}
      {showAdd && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setShowAdd(false)}>
          <div style={{ width: 560, maxHeight: "80vh", overflowY: "auto", background: "var(--surface, #1a1b2e)", borderRadius: 16, padding: 24 }}
            onClick={e => e.stopPropagation()}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>添加代码片段</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input className="input" placeholder="标题" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
              <select className="input" value={newLang} onChange={e => setNewLang(e.target.value)}>
                {LANG_OPTIONS.filter(l => l !== "all").map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {TAG_OPTIONS.map(t => (
                  <button key={t}
                    onClick={() => setNewTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                    style={{
                      padding: "4px 10px", borderRadius: 8, fontSize: 12, cursor: "pointer",
                      border: "1px solid rgba(255,255,255,0.1)",
                      background: newTags.includes(t) ? "#4338ca" : "transparent",
                      color: newTags.includes(t) ? "white" : "#9ca3af"
                    }}>{t}</button>
                ))}
              </div>
              <textarea className="input" rows={8} placeholder="粘贴代码..." value={newCode} onChange={e => setNewCode(e.target.value)}
                style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 13 }} />
              <input className="input" placeholder="备注（可选）" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button className="btn-ghost" onClick={() => setShowAdd(false)}>取消</button>
                <button className="btn-primary" onClick={handleCreate} disabled={create.isPending}>
                  {create.isPending ? "保存中..." : "保存"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
