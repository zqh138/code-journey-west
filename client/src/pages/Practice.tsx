import type React from "react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { QuestionDifficulty, QuestionLanguage, QuestionType, useQuestions } from "../hooks/usePractice";
import { getPrimaryLanguage, toPracticeLanguage } from "../lib/language";

function langLabel(v: QuestionLanguage) {
  return (
    {
      javascript: "JS",
      python: "Python",
      java: "Java",
      go: "Go",
      cpp: "C++",
      html: "HTML",
      css: "CSS"
    }[v] ?? v
  );
}

function langStyle(v: QuestionLanguage): React.CSSProperties {
  const base: React.CSSProperties = { padding: "2px 10px", borderRadius: 20, fontSize: 11, fontFamily: "monospace", border: "1px solid" };
  if (v === "javascript") return { ...base, background: "#fef9c3", color: "#854d0e", borderColor: "#fde68a" };
  if (v === "python") return { ...base, background: "#dbeafe", color: "#1e40af", borderColor: "#93c5fd" };
  if (v === "java") return { ...base, background: "#ffedd5", color: "#c2410c", borderColor: "#fdba74" };
  if (v === "go") return { ...base, background: "#cffafe", color: "#155e75", borderColor: "#67e8f9" };
  if (v === "cpp") return { ...base, background: "#dbeafe", color: "#1e3a8a", borderColor: "#93c5fd" };
  if (v === "html") return { ...base, background: "#fee2e2", color: "#991b1b", borderColor: "#fca5a5" };
  return { ...base, background: "#e0e7ff", color: "#3730a3", borderColor: "#a5b4fc" };
}

function typeLabelRow(t: string) {
  const m: Record<string, string> = {
    choice: "📝 选择题",
    code: "💻 编程题",
    bug_find: "🐛 找错题",
    read_code: "🔍 代码阅读",
    fill_blank: "📝 填空",
    design: "🏗️ 设计"
  };
  return m[t] ?? t;
}

function diffStyle(v: QuestionDifficulty): React.CSSProperties {
  if (v === "easy") return { color: "#059669", fontWeight: 600 };
  if (v === "medium") return { color: "#d97706", fontWeight: 600 };
  return { color: "#dc2626", fontWeight: 600 };
}

export default function Practice() {
  const [language, setLanguage] = useState<"" | QuestionLanguage>(() => {
    const pl = getPrimaryLanguage();
    return pl ? (toPracticeLanguage(pl) as "" | QuestionLanguage) : "";
  });
  const [difficulty, setDifficulty] = useState<"" | QuestionDifficulty>("");
  const [type, setType] = useState<"" | QuestionType>("");
  const [page, setPage] = useState(1);

  const query = useMemo(
    () => ({
      language: language || undefined,
      difficulty: difficulty || undefined,
      type: type || undefined,
      page
    }),
    [language, difficulty, type, page]
  );
  const q = useQuestions(query);

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10 space-y-4">
        <div className="glass rounded-2xl p-4">
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--accent)", fontWeight: 600 }}>Practice</div>
          <div style={{ marginTop: 4, fontSize: 22, fontWeight: 800, color: "var(--text)" }}>刷题练习</div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              className="input"
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value as "" | QuestionLanguage);
                setPage(1);
              }}
            >
              <option value="">语言：全部</option>
              <option value="javascript">JS</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="go">Go</option>
              <option value="cpp">C++</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
            </select>

            <select
              className="input"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value as "" | QuestionDifficulty);
                setPage(1);
              }}
            >
              <option value="">难度：全部</option>
              <option value="easy">简单</option>
              <option value="medium">中等</option>
              <option value="hard">困难</option>
            </select>

            <select
              className="input"
              value={type}
              onChange={(e) => {
                setType(e.target.value as "" | QuestionType);
                setPage(1);
              }}
            >
              <option value="">类型：全部</option>
              <option value="choice">选择题</option>
              <option value="code">编程题</option>
              <option value="bug_find">找错题</option>
              <option value="read_code">代码阅读</option>
              <option value="fill_blank">填空题</option>
              <option value="design">设计题</option>
            </select>
          </div>
        </div>

        <div className="glass rounded-2xl p-4 overflow-x-auto">
          {q.isLoading ? <div style={{ padding: 16, color: "var(--text2)" }}>加载中...</div> : null}
          {q.isError ? <div style={{ padding: 16, color: "var(--danger)" }}>题库加载失败</div> : null}

          {!q.isLoading && !q.isError ? (
            <table style={{ width: "100%", minWidth: 760, fontSize: 13, borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>序号</th>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>题目名</th>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>语言</th>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>难度</th>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>类型</th>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>难度星</th>
                  <th style={{ textAlign: "left", padding: "12px 8px", color: "var(--muted)", fontWeight: 500 }}>完成状态</th>
                </tr>
              </thead>
              <tbody>
                {(q.data?.items ?? []).map((item) => (
                  <tr key={item.id} style={{ borderBottom: "1px solid var(--bg2)", transition: "background 0.15s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg2)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}>
                    <td style={{ padding: "12px 8px", color: "var(--muted)", fontFamily: "monospace" }}>{item.index}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <Link style={{ color: "var(--text)", textDecoration: "none" }} to={`/practice/${item.id}`}>
                        {item.title}
                      </Link>
                    </td>
                    <td style={{ padding: "12px 8px" }}>
                      <span style={langStyle(item.language)}>
                        {langLabel(item.language)}
                      </span>
                    </td>
                    <td style={{ padding: "12px 8px", ...diffStyle(item.difficulty) }}>
                      {item.difficulty === "easy" ? "简单" : item.difficulty === "medium" ? "中等" : "困难"}
                    </td>
                    <td style={{ padding: "12px 8px", color: "var(--text2)" }}>{typeLabelRow(item.type)}</td>
                    <td style={{ padding: "12px 8px", color: "#f59e0b", fontFamily: "monospace", fontSize: 12 }}>{"★".repeat(item.starRating)}</td>
                    <td style={{ padding: "12px 8px" }}>
                      {item.solved ? (
                        item.type === "code" && item.solvedLanguage ? (
                          <span style={{ color: "#059669", fontFamily: "monospace" }}>{item.solvedLanguage} ✓</span>
                        ) : (
                          <span style={{ color: "#059669" }}>✓</span>
                        )
                      ) : (
                        <span style={{ color: "var(--muted)" }}>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}

          <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13 }}>
            <div style={{ color: "var(--muted)", fontFamily: "monospace" }}>
              第 {q.data?.page ?? page} / {q.data?.totalPages ?? 1} 页
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                上一页
              </button>
              <button
                className="btn-ghost"
                disabled={page >= (q.data?.totalPages ?? 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

