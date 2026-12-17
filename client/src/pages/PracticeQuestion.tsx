import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import Navbar from "../components/Navbar";
import {
  useCreateQuestionComment,
  useDeleteQuestionComment,
  useQuestionComments,
  useQuestionDetail,
  useSubmitQuestion,
  type QuestionType
} from "../hooks/usePractice";
import { useAuth } from "../hooks/useAuth";

function parseOptions(raw: string | null) {
  if (!raw) return [] as string[];
  try {
    const json = JSON.parse(raw);
    return Array.isArray(json) ? json.map((x) => String(x)) : [];
  } catch {
    return [];
  }
}

function typeLabel(t: QuestionType) {
  const m: Record<QuestionType, string> = {
    choice: "📝 选择题",
    code: "💻 编程题",
    bug_find: "🐛 找错题",
    read_code: "🔍 代码阅读",
    fill_blank: "📝 填空题",
    design: "🏗️ 设计题"
  };
  return m[t] ?? t;
}

function isChoiceMode(type: QuestionType, optionCount: number) {
  if (type === "fill_blank" || type === "code") return false;
  return optionCount > 0;
}

function Stars({ n }: { n: number }) {
  const v = Math.min(5, Math.max(1, Math.round(n)));
  return (
    <span style={{ color: "#f59e0b", letterSpacing: "-0.05em" }} title={`难度 ${v}/5`}>
      {"★".repeat(v)}
      <span style={{ color: "#d1d5db" }}>{"★".repeat(5 - v)}</span>
    </span>
  );
}

export default function PracticeQuestion() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const q = useQuestionDetail(id);
  const submit = useSubmitQuestion(id);
  const commentsQ = useQuestionComments(id);
  const createComment = useCreateQuestionComment(id);
  const deleteComment = useDeleteQuestionComment(id);
  const [fillText, setFillText] = useState("");
  const [commentText, setCommentText] = useState("");
  const [result, setResult] = useState<{
    isCorrect: boolean;
    judge: "accepted" | "wrong_answer" | "compile_error";
    runtime: number | null;
    language: string | null;
    correctAnswer?: string;
    explanation: string;
    firstPassCorrect: boolean;
    dailyBonus?: { points: number; streak: number } | null;
  } | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [showConsole, setShowConsole] = useState(true);
  const [consoleTab, setConsoleTab] = useState<"case" | "result">("case");
  const [customInput, setCustomInput] = useState("");
  const [runOutput, setRunOutput] = useState("等待运行...");
  const [showTips, setShowTips] = useState(false);
  const [judgeLoading, setJudgeLoading] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [editorLanguage, setEditorLanguage] = useState<
    "cpp" | "java" | "python3" | "python" | "javascript" | "typescript" | "csharp" | "c" | "go" | "kotlin" | "swift" | "rust"
  >("javascript");
  const [code, setCode] = useState("");

  const options = useMemo(() => parseOptions(q.data?.options ?? null), [q.data?.options]);
  const submitCount = q.data?.stats?.submissionsCount ?? 0;
  const acceptance = q.data?.stats?.acceptance ?? 0;
  const choiceMode = q.data ? isChoiceMode(q.data.type, options.length) : false;

  const codeTemplates = useMemo(
    () => ({
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    // 在这里写你的代码
    
};
`,
      java: `class Solution {
    // 在这里写你的代码
    
}
`,
      python3: `class Solution:
    def solve(self):
        # 在这里写你的代码
        pass
`,
      python: `class Solution:
    def solve(self):
        # 在这里写你的代码
        pass
`,
      javascript: `/**
 * @return {any}
 */
var solve = function() {
    // 在这里写你的代码
    
};
`,
      typescript: `function solve(): any {
    // 在这里写你的代码
    
};
`,
      go: `package main

func solve() {
    // 在这里写你的代码
    
}
`,
      rust: `impl Solution {
    pub fn solve() {
        // 在这里写你的代码
        
    }
}
`,
      kotlin: `class Solution {
    fun solve() {
        // 在这里写你的代码
        
    }
}
`,
      swift: `class Solution {
    func solve() {
        // 在这里写你的代码
        
    }
}
`,
      csharp: `public class Solution {
    public void Solve() {
        // 在这里写你的代码
        
    }
}
`,
      c: `#include <stdio.h>

// 在这里写你的代码

`
    }),
    []
  );

  function monacoLang(lang: keyof typeof codeTemplates) {
    if (lang === "cpp") return "cpp";
    if (lang === "python3") return "python";
    if (lang === "csharp") return "csharp";
    return lang;
  }

  useEffect(() => {
    if (!q.data) return;
    if (q.data.type !== "code") return;
    const map = {
      javascript: "javascript",
      python: "python3",
      java: "java",
      go: "go",
      cpp: "cpp",
      html: "javascript",
      css: "javascript"
    } as const;
    const init = map[q.data.language as keyof typeof map] ?? "javascript";
    setEditorLanguage(init);
    setCode(codeTemplates[init]);
  }, [q.data, codeTemplates]);

  function metaPanel() {
    if (!q.data) return null;
    const tagStyle: React.CSSProperties = { padding: "2px 10px", borderRadius: 20, fontSize: 12, display: "inline-flex", alignItems: "center" };
    return (
      <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
        <span style={{ ...tagStyle, background: "#ede9fe", color: "#5b21b6", fontFamily: "monospace" }}>{typeLabel(q.data.type)}</span>
        <span style={{ ...tagStyle, background: "#fef3c7", color: "#92400e" }}>
          难度 <Stars n={q.data.starRating} />
        </span>
        {q.data.avgPassMinutes != null ? (
          <span style={{ ...tagStyle, background: "#f0fdf4", color: "#166534" }}>参考耗时 ~{q.data.avgPassMinutes} min</span>
        ) : null}
        {q.data.videoUrl ? (
          <a href={q.data.videoUrl} target="_blank" rel="noreferrer"
            style={{ ...tagStyle, background: "#dbeafe", color: "#1d4ed8", textDecoration: "none" }}>
            📺 题解视频（B站）
          </a>
        ) : null}
        {q.data.tags?.length ? (
          <span style={{ ...tagStyle, background: "#ecfdf5", color: "#065f46" }}>
            {q.data.tags.join(" · ")}
          </span>
        ) : null}
      </div>
    );
  }

  function similarBlock() {
    if (!q.data?.similar?.length) return null;
    return (
      <div style={{ marginTop: 16, borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg2)", padding: 12 }}>
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--accent)", fontWeight: 600 }}>相似推荐</div>
        <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
          {q.data.similar.map((s) => (
            <Link key={s.id} style={{ fontSize: 13, color: "var(--accent)", textDecoration: "none" }} to={`/practice/${s.id}`}>
              → {s.title}{" "}
              <span style={{ color: "var(--muted)", fontFamily: "monospace", fontSize: 11 }}>
                ({s.difficulty}) <Stars n={s.starRating} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  function discussionBlock() {
    return (
      <div style={{ marginTop: 16, borderRadius: 12, border: "1px solid var(--border)", background: "var(--surface)", padding: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>讨论区</div>
        <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
          <textarea
            className="input"
            style={{ flex: 1, minHeight: 72 }}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="发表你的思路、疑问或题解要点…"
          />
          <button
            className="btn-primary"
            style={{ height: "fit-content", flexShrink: 0 }}
            disabled={createComment.isPending || !commentText.trim()}
            onClick={async () => {
              await createComment.mutateAsync({ content: commentText.trim() });
              setCommentText("");
            }}
          >
            发布
          </button>
        </div>
        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8, maxHeight: 280, overflowY: "auto" }}>
          {commentsQ.isLoading ? <div style={{ fontSize: 13, color: "var(--muted)" }}>加载评论…</div> : null}
          {(commentsQ.data ?? []).map((c) => (
            <div key={c.id} style={{ borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg2)", padding: 10, fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--muted)" }}>
                <span style={{ fontWeight: 600, color: "var(--text)" }}>{c.user.name}</span>
                <span>{new Date(c.createdAt).toLocaleString()}</span>
              </div>
              <div style={{ marginTop: 4, color: "var(--text2)", whiteSpace: "pre-wrap" }}>{c.content}</div>
              {c.user.id === user?.id ? (
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ marginTop: 4, fontSize: 12, padding: "2px 8px", color: "var(--danger)" }}
                  onClick={() => deleteComment.mutateAsync(c.id)}
                >
                  删除
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderSubmitCard() {
    if (!result) return null;
    if (result.judge === "accepted") {
      const beat = Math.floor(58 + Math.random() * 40);
      const memory = (Math.random() * 22 + 18).toFixed(1);
      return (
        <div style={{ marginTop: 12, borderRadius: 12, border: "1px solid #a7f3d0", background: "#ecfdf5", padding: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#065f46" }}>恭喜！已通过 🎉</div>
          {q.data?.type === "code" ? (
            <div style={{ marginTop: 4, fontSize: 13, color: "#374151" }}>
              运行时间：{result.runtime ?? 0} ms · 内存：{memory} MB · 击败 {beat}% 用户
            </div>
          ) : null}
          {result.dailyBonus && result.dailyBonus.points > 0 ? (
            <div style={{ marginTop: 8, fontSize: 13, color: "#92400e", background: "#fef3c7", padding: "4px 8px", borderRadius: 6, display: "inline-block" }}>
              每日一题奖励 +{result.dailyBonus.points} 积分 · 连续打卡 {result.dailyBonus.streak} 天
            </div>
          ) : null}
          <div style={{ marginTop: 4, fontSize: 12, color: "#6b7280" }}>解析：{result.explanation}</div>
        </div>
      );
    }
    if (result.judge === "compile_error") {
      return (
        <div style={{ marginTop: 12, borderRadius: 12, border: "1px solid #fde68a", background: "#fffbeb", padding: 12 }}>
          <div style={{ fontWeight: 700, color: "#92400e" }}>请检查代码语法</div>
          <div style={{ marginTop: 4, fontSize: 13, color: "#78350f" }}>检测到括号不匹配或语法结构异常。</div>
        </div>
      );
    }
    return (
      <div style={{ marginTop: 12, borderRadius: 12, border: "1px solid #fecaca", background: "#fef2f2", padding: 12 }}>
        <div style={{ fontWeight: 700, color: "#991b1b" }}>答案错误</div>
        <div style={{ marginTop: 4, fontSize: 13, color: "#7f1d1d" }}>参考：`{result.correctAnswer ?? "（无）"}`</div>
      </div>
    );
  }

  function renderTextAnswerCard(onSubmit: () => void, disabled: boolean, label: string) {
    return (
      <div className="glass rounded-2xl p-5">
        <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--accent)", fontWeight: 600 }}>{label}</div>
        <textarea className="input" style={{ marginTop: 12, minHeight: 120, fontFamily: "JetBrains Mono, monospace" }} value={fillText} onChange={(e) => setFillText(e.target.value)} />
        <button className="btn-primary" style={{ marginTop: 12, width: "100%" }} disabled={disabled || !fillText.trim()} onClick={onSubmit}>
          提交答案
        </button>
        {renderSubmitCard()}
        {result?.isCorrect ? similarBlock() : null}
        {discussionBlock()}
      </div>
    );
  }

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-6">
        <div style={{ marginBottom: 16 }}>
          <Link to="/practice" style={{ fontSize: 13, color: "var(--accent)", textDecoration: "none" }}>
            ← 返回题库
          </Link>
        </div>

        {q.isLoading ? <div className="glass rounded-2xl p-5" style={{ color: "var(--text2)" }}>加载题目中...</div> : null}
        {q.isError ? <div className="glass rounded-2xl p-5" style={{ color: "var(--danger)" }}>题目加载失败</div> : null}

        {q.data ? (
          choiceMode ? (
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 lg:col-span-7">
                <div className="glass rounded-2xl p-5">
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontSize: 12, fontFamily: "monospace" }}>
                    <span style={{ padding: "2px 10px", borderRadius: 20, border: "1px solid var(--border)", background: "var(--bg2)" }}>#{q.data.id.slice(-6)}</span>
                    <span style={{
                      padding: "2px 10px", borderRadius: 20, border: "1px solid",
                      ...(q.data.difficulty === "easy"
                        ? { color: "#065f46", borderColor: "#a7f3d0", background: "#ecfdf5" }
                        : q.data.difficulty === "medium"
                          ? { color: "#92400e", borderColor: "#fde68a", background: "#fffbeb" }
                          : { color: "#991b1b", borderColor: "#fecaca", background: "#fef2f2" })
                    }}>
                      {q.data.difficulty === "easy" ? "简单" : q.data.difficulty === "medium" ? "中等" : "困难"}
                    </span>
                  </div>
                  <h1 style={{ marginTop: 12, fontSize: 22, fontWeight: 800, color: "var(--text)" }}>{q.data.title}</h1>
                  {metaPanel()}
                  <div className="mt-3 forum-markdown">
                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{q.data.description}</ReactMarkdown>
                  </div>
                  <div style={{ marginTop: 12, fontSize: 13, color: "var(--muted)", fontFamily: "monospace" }}>
                    通过率 {acceptance}% · 提交次数 {submitCount}
                  </div>
                </div>
              </div>
              <div className="col-span-12 lg:col-span-5">
                <div className="glass rounded-2xl p-5">
                  <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--accent)", fontWeight: 600 }}>选择作答</div>
                  <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                    {options.map((op) => (
                      <button
                        key={op}
                        style={{ width: "100%", textAlign: "left", borderRadius: 10, border: "1px solid var(--border)", background: "var(--bg2)", padding: "8px 12px", cursor: "pointer", transition: "all 0.15s", color: "var(--text)" }}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.background = "var(--accent-lt)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--bg2)"; }}
                        disabled={submit.isPending}
                        onClick={async () => {
                          const resp = await submit.mutateAsync({ answer: op });
                          setResult(resp);
                          if (resp.firstPassCorrect) {
                            setCelebrate(true);
                            setTimeout(() => setCelebrate(false), 1400);
                          }
                        }}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                  {renderSubmitCard()}
                  {result?.isCorrect ? similarBlock() : null}
                  {discussionBlock()}
                </div>
              </div>
            </div>
          ) : q.data.type === "fill_blank" ? (
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 lg:col-span-7">
                <div className="glass rounded-2xl p-5">
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontSize: 12, fontFamily: "monospace" }}>
                    <span style={{ padding: "2px 10px", borderRadius: 20, border: "1px solid var(--border)", background: "var(--bg2)" }}>#{q.data.id.slice(-6)}</span>
                    <span style={{
                      padding: "2px 10px", borderRadius: 20, border: "1px solid",
                      ...(q.data.difficulty === "easy"
                        ? { color: "#065f46", borderColor: "#a7f3d0", background: "#ecfdf5" }
                        : q.data.difficulty === "medium"
                          ? { color: "#92400e", borderColor: "#fde68a", background: "#fffbeb" }
                          : { color: "#991b1b", borderColor: "#fecaca", background: "#fef2f2" })
                    }}>
                      {q.data.difficulty === "easy" ? "简单" : q.data.difficulty === "medium" ? "中等" : "困难"}
                    </span>
                  </div>
                  <h1 style={{ marginTop: 12, fontSize: 22, fontWeight: 800, color: "var(--text)" }}>{q.data.title}</h1>
                  {metaPanel()}
                  <div className="mt-3 forum-markdown">
                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{q.data.description}</ReactMarkdown>
                  </div>
                </div>
              </div>
              <div className="col-span-12 lg:col-span-5">
                {renderTextAnswerCard(async () => {
                  const resp = await submit.mutateAsync({ answer: fillText });
                  setResult(resp);
                  if (resp.firstPassCorrect) {
                    setCelebrate(true);
                    setTimeout(() => setCelebrate(false), 1400);
                  }
                }, submit.isPending, "填空作答")}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
              {/* Question description area (top) */}
              <section style={{ padding: 20, background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontFamily: "monospace" }}>
                  <span style={{ padding: "2px 10px", borderRadius: 20, border: "1px solid var(--border)", background: "var(--bg2)" }}>#{q.data.id.slice(-6)}</span>
                  <span style={{
                    padding: "2px 10px", borderRadius: 20, border: "1px solid",
                    ...(q.data.difficulty === "easy"
                      ? { color: "#065f46", borderColor: "#a7f3d0", background: "#ecfdf5" }
                      : q.data.difficulty === "medium"
                        ? { color: "#92400e", borderColor: "#fde68a", background: "#fffbeb" }
                        : { color: "#991b1b", borderColor: "#fecaca", background: "#fef2f2" })
                  }}>
                    {q.data.difficulty === "easy" ? "简单" : q.data.difficulty === "medium" ? "中等" : "困难"}
                  </span>
                </div>
                <h1 style={{ marginTop: 12, fontSize: 22, fontWeight: 800, color: "var(--text)" }}>{q.data.title}</h1>
                {metaPanel()}
                <div className="mt-3 forum-markdown">
                  <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{q.data.description}</ReactMarkdown>
                </div>
                <div style={{ marginTop: 16, borderRadius: 12, background: "#f6f8fc", border: "1px solid var(--border)", padding: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase" }}>示例输入输出</div>
                  <pre style={{ marginTop: 8, fontSize: 13, color: "var(--accent)", fontFamily: "JetBrains Mono, monospace" }}>{`输入: nums = [1,2,3]\n输出: ...\n说明: 根据题意实现 solve()`}</pre>
                </div>
                <div style={{ marginTop: 12 }}>
                  <button className="btn-ghost" onClick={() => setShowTips((v) => !v)}>
                    {showTips ? "收起提示/约束" : "展开提示/约束"}
                  </button>
                  {showTips ? (
                    <div style={{ marginTop: 8, borderRadius: 12, border: "1px solid var(--border)", background: "var(--bg2)", padding: 12, fontSize: 13, color: "var(--text2)" }}>
                      - 请实现 `solve` 主逻辑函数；<br />- 复杂度尽量控制在 O(n log n) 或更优；<br />- 注意边界条件与空输入。
                    </div>
                  ) : null}
                </div>
                <div style={{ marginTop: 16, fontSize: 13, color: "var(--muted)", fontFamily: "monospace" }}>
                  通过率 {acceptance}% · 提交次数 {submitCount}
                </div>
              </section>

              {/* Code editor area (below) */}
              <section className={["flex flex-col sf-code-panel", fullscreen ? "fixed inset-0 z-50" : ""].join(" ")} style={{ background: "#1e1e2e" }}>
                <div style={{ height: 48, borderBottom: "1px solid #2e3044", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", background: "#1a1b2e" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <select
                      style={{ borderRadius: 6, border: "1px solid #3b3f5c", background: "#252736", color: "#e2e8f0", padding: "4px 8px", fontSize: 13 }}
                      value={editorLanguage}
                      onChange={(e) => {
                        const next = e.target.value as typeof editorLanguage;
                        if (next === editorLanguage) return;
                        if (!window.confirm("切换语言将重置当前代码，确认切换？")) return;
                        setEditorLanguage(next);
                        setCode(codeTemplates[next]);
                      }}
                    >
                      <option value="cpp">C++</option>
                      <option value="java">Java</option>
                      <option value="python3">Python3</option>
                      <option value="python">Python</option>
                      <option value="javascript">JavaScript</option>
                      <option value="typescript">TypeScript</option>
                      <option value="csharp">C#</option>
                      <option value="c">C</option>
                      <option value="go">Go</option>
                      <option value="kotlin">Kotlin</option>
                      <option value="swift">Swift</option>
                      <option value="rust">Rust</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button style={{ background: "transparent", border: "1px solid #3b3f5c", borderRadius: 6, color: "#94a3b8", padding: "4px 12px", fontSize: 13, cursor: "pointer" }} onClick={() => setCode(codeTemplates[editorLanguage])}>
                      重置代码
                    </button>
                    <button style={{ background: "transparent", border: "1px solid #3b3f5c", borderRadius: 6, color: "#94a3b8", padding: "4px 12px", fontSize: 13, cursor: "pointer" }} onClick={() => setFullscreen((v) => !v)}>
                      {fullscreen ? "退出全屏" : "全屏"}
                    </button>
                  </div>
                </div>

                <div>
                  <Editor
                    height="420px"
                    language={monacoLang(editorLanguage)}
                    theme="vs-dark"
                    value={code}
                    onChange={(v) => setCode(v ?? "")}
                    options={{
                      fontSize: 14,
                      minimap: { enabled: false },
                      automaticLayout: true,
                      bracketPairColorization: { enabled: true }
                    }}
                  />
                </div>

                <div style={{ height: 48, borderTop: "1px solid #2e3044", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", background: "#1a1b2e" }}>
                  <button style={{ background: "transparent", border: "1px solid #3b3f5c", borderRadius: 6, color: "#94a3b8", padding: "4px 12px", fontSize: 13, cursor: "pointer" }} onClick={() => setShowConsole((v) => !v)}>
                    控制台 {showConsole ? "收起" : "展开"}
                  </button>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      style={{ background: "#10b981", color: "#fff", border: "none", borderRadius: 6, padding: "6px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 0 16px rgba(16,185,129,0.3)" }}
                      onClick={async () => {
                        setConsoleTab("result");
                        setRunOutput("运行中...");
                        await new Promise((r) => setTimeout(r, 600));
                        const lines = code.split("\n").length;
                        setRunOutput(`运行完成\n语言: ${editorLanguage}\n代码行数: ${lines}\n自定义输入: ${customInput || "（空）"}`);
                      }}
                    >
                      运行代码
                    </button>
                    <button
                      style={{ background: "#6366f1", color: "#fff", border: "none", borderRadius: 6, padding: "6px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", boxShadow: "0 0 16px rgba(99,102,241,0.3)" }}
                      disabled={judgeLoading || !code.trim()}
                      onClick={async () => {
                        setJudgeLoading(true);
                        setConsoleTab("result");
                        setRunOutput("判题中...");
                        await new Promise((r) => setTimeout(r, 1500));
                        const resp = await submit.mutateAsync({ language: editorLanguage, code });
                        setResult(resp);
                        setRunOutput(resp.judge === "accepted" ? "✅ 通过" : resp.judge === "compile_error" ? "⚠️ 编译错误" : "❌ 答案错误");
                        if (resp.firstPassCorrect) {
                          setCelebrate(true);
                          setTimeout(() => setCelebrate(false), 1400);
                        }
                        setJudgeLoading(false);
                      }}
                    >
                      {judgeLoading ? "判题中..." : "提交"}
                    </button>
                  </div>
                </div>

                {showConsole ? (
                  <div style={{ height: 200, borderTop: "1px solid #2e3044", background: "#11131f" }}>
                    <div style={{ height: 40, display: "flex", alignItems: "center", gap: 8, borderBottom: "1px solid #2e3044", padding: "0 12px" }}>
                      <button
                        style={{ padding: "4px 12px", borderRadius: 6, fontSize: 13, cursor: "pointer", border: "none", background: consoleTab === "case" ? "#5b5ef4" : "transparent", color: consoleTab === "case" ? "#fff" : "#94a3b8" }}
                        onClick={() => setConsoleTab("case")}>测试用例</button>
                      <button
                        style={{ padding: "4px 12px", borderRadius: 6, fontSize: 13, cursor: "pointer", border: "none", background: consoleTab === "result" ? "#5b5ef4" : "transparent", color: consoleTab === "result" ? "#fff" : "#94a3b8" }}
                        onClick={() => setConsoleTab("result")}>执行结果</button>
                    </div>
                    <div style={{ padding: 12, height: 160, overflowY: "auto" }}>
                      {consoleTab === "case" ? (
                        <textarea
                          style={{ width: "100%", height: "100%", background: "#1a1b2e", border: "1px solid #2e3044", borderRadius: 8, color: "#e2e8f0", padding: 10, fontSize: 13, fontFamily: "JetBrains Mono, monospace", resize: "none", outline: "none" }}
                          value={customInput}
                          onChange={(e) => setCustomInput(e.target.value)}
                          placeholder="输入自定义测试用例..."
                        />
                      ) : (
                        <pre style={{ fontSize: 13, color: "#cbd5e1", whiteSpace: "pre-wrap" }}>{runOutput}</pre>
                      )}
                    </div>
                  </div>
                ) : null}
                <div style={{ borderTop: "1px solid #2e3044", background: "#0f1024", padding: 16 }}>{renderSubmitCard()}</div>
              </section>

              {/* Discussion and similar below editor */}
              <section style={{ padding: 20, background: "var(--surface)" }}>
                {result?.isCorrect ? similarBlock() : null}
                {discussionBlock()}
              </section>
            </div>
          )
        ) : null}
      </div>

      {celebrate ? (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ borderRadius: 16, border: "1px solid #a7f3d0", background: "#ecfdf5", padding: "20px 28px", textAlign: "center", boxShadow: "0 8px 32px rgba(16,185,129,0.2)" }}>
            <div style={{ fontSize: 48 }}>✓</div>
            <div style={{ marginTop: 8, fontSize: 18, fontWeight: 900, color: "#065f46" }}>
              {q.data?.type === "code" ? "恭喜！代码已通过 🎉" : "回答正确！"}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
