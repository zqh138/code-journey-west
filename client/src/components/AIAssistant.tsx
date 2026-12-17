import { useState, useRef, useEffect, useCallback, useMemo, type KeyboardEvent } from "react";
import { useLocation, useMatch } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import { api } from "../api/client";
import { useQuestionDetail, type QuestionType } from "../hooks/usePractice";
import { useProjectDetail } from "../hooks/useProjects";

type Msg = { role: "user" | "assistant"; content: string };

const STORAGE_KEY_PREFIX = "ai_chat_history_v2";
const MAX_MESSAGES = 50;
const CONTEXT_SIZE = 10;
const PAGE_ACTION = "解析这一页";
const QUICK = ["解释这个概念", "给个代码示例", "有什么练习题", "帮我 debug"];

const WELCOME = `你好！我是代码西行记的 AI 学习助手。
我会自动结合你当前正在看的页面来回答。

比如你在题目页问“这题考什么”，我会直接按当前题目来讲。`;

function loadHistory(storageKey: string): Msg[] {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.slice(-MAX_MESSAGES) : [];
  } catch {
    return [];
  }
}

function saveHistory(storageKey: string, msgs: Msg[]) {
  localStorage.setItem(storageKey, JSON.stringify(msgs.slice(-MAX_MESSAGES)));
}

function cleanText(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, " [代码块] ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[[^\]]+\]\([^)]+\)/g, " ")
    .replace(/[#>*_|~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}...`;
}

function parseOptions(raw: string | null) {
  if (!raw) return [] as string[];
  try {
    const json = JSON.parse(raw);
    return Array.isArray(json) ? json.map((x) => String(x)) : [];
  } catch {
    return [];
  }
}

function questionTypeLabel(type: QuestionType) {
  const map: Record<QuestionType, string> = {
    choice: "选择题",
    code: "编程题",
    bug_find: "找错题",
    read_code: "代码阅读",
    fill_blank: "填空题",
    design: "设计题"
  };
  return map[type] ?? type;
}

function buildFallbackPageContext(pathname: string) {
  if (typeof document === "undefined") return "";
  const heading = Array.from(document.querySelectorAll("h1, h2"))
    .map((node) => node.textContent?.trim() ?? "")
    .find(Boolean);
  const contentRoot = document.querySelector(".app-content") as HTMLElement | null;
  const visibleText = cleanText(contentRoot?.innerText ?? document.body.innerText ?? "");
  const parts = [
    "页面类型：站内页面",
    `当前路径：${pathname}`,
    heading ? `页面标题：${heading}` : "",
    visibleText ? `页面可见内容摘要：${truncateText(visibleText, 700)}` : "",
    "请把这些信息视为用户当前正在查看的页面内容，不要再向用户索要“这一页是什么”。"
  ].filter(Boolean);
  return parts.join("\n");
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const location = useLocation();
  const practiceMatch = useMatch("/practice/:id");
  const projectMatch = useMatch("/projects/:id");
  const projectStepMatch = useMatch("/projects/:id/steps/:stepIndex");
  const practiceId = practiceMatch?.params.id ?? "";
  const projectId = projectStepMatch?.params.id ?? projectMatch?.params.id ?? "";
  const projectStepIndex = projectStepMatch?.params.stepIndex ? Number(projectStepMatch.params.stepIndex) : null;
  const storageKey = useMemo(() => {
    if (practiceId) return `${STORAGE_KEY_PREFIX}:practice:${practiceId}`;
    if (projectId && projectStepIndex) return `${STORAGE_KEY_PREFIX}:project-step:${projectId}:${projectStepIndex}`;
    if (projectId) return `${STORAGE_KEY_PREFIX}:project:${projectId}`;
    return `${STORAGE_KEY_PREFIX}:route:${location.pathname}`;
  }, [location.pathname, practiceId, projectId, projectStepIndex]);
  const questionQ = useQuestionDetail(practiceId);
  const projectQ = useProjectDetail(projectId);
  const options = useMemo(() => parseOptions(questionQ.data?.options ?? null), [questionQ.data?.options]);

  useEffect(() => {
    setMsgs(loadHistory(storageKey));
  }, [storageKey]);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [msgs, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const pageInsight = useMemo(() => {
    if (practiceId && questionQ.data) {
      const q = questionQ.data;
      const parts = [
        "页面类型：练习题详情页",
        `当前路径：${location.pathname}`,
        `题目标题：${q.title}`,
        `题目语言：${q.language}`,
        `题目难度：${q.difficulty}`,
        `题目类型：${questionTypeLabel(q.type)}`,
        q.tags.length ? `标签：${q.tags.join("、")}` : "",
        q.avgPassMinutes != null ? `参考耗时：约 ${q.avgPassMinutes} 分钟` : "",
        `通过率：${q.stats.acceptance}%`,
        `提交次数：${q.stats.submissionsCount}`,
        `题目描述：${truncateText(cleanText(q.description), 1200)}`,
        options.length ? `当前可见选项：${options.map((op, index) => `${index + 1}. ${op}`).join("；")}` : "",
        "请直接结合这道题和当前页面内容回答，不要再向用户索要额外页面上下文。"
      ].filter(Boolean);
      return {
        label: `题目：${q.title}`,
        context: parts.join("\n")
      };
    }

    if (projectId && projectQ.data) {
      const project = projectQ.data;
      const step = projectStepIndex ? project.steps[projectStepIndex - 1] : null;
      const parts = [
        step ? "页面类型：实战项目步骤讲解页" : "页面类型：实战项目详情页",
        `当前路径：${location.pathname}`,
        `项目标题：${project.title}`,
        `项目语言：${project.language}`,
        `项目难度：${project.difficulty}`,
        project.tags.length ? `技术标签：${project.tags.join("、")}` : "",
        `项目简介：${truncateText(cleanText(project.description), 900)}`,
        `项目步骤总数：${project.steps.length}`,
        step ? `当前步骤：第 ${projectStepIndex} 步 ${step.title}` : "",
        step ? `步骤说明：${truncateText(cleanText(`${step.detail} ${step.tip ?? ""}`), 400)}` : "",
        "请优先结合当前项目页面内容给出讲解或建议。"
      ].filter(Boolean);
      return {
        label: step ? `项目步骤：${project.title} / ${step.title}` : `项目：${project.title}`,
        context: parts.join("\n")
      };
    }

    const fallback = buildFallbackPageContext(location.pathname);
    if (!fallback) return null;
    return {
      label: "当前页面",
      context: fallback
    };
  }, [location.pathname, options, practiceId, projectId, projectQ.data, projectStepIndex, questionQ.data]);

  const quickActions = useMemo(
    () => (pageInsight ? [PAGE_ACTION, ...QUICK] : QUICK),
    [pageInsight]
  );

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const userMsg: Msg = { role: "user", content: trimmed };
      const next = [...msgs, userMsg];
      setMsgs(next);
      saveHistory(storageKey, next);
      setInput("");
      setLoading(true);

      const requestUserMsg: Msg = {
        role: "user",
        content:
          trimmed === PAGE_ACTION && pageInsight
            ? "请结合当前页面内容，先告诉我这页正在讲什么，再用适合初学者的方式分步骤解释重点。如果这是题目页，优先解释题意、考点、思路和常见误区，不要只甩最终答案。"
            : trimmed
      };

      try {
        const requestHistory = [...msgs, requestUserMsg];
        const recent = pageInsight ? requestHistory.slice(-(CONTEXT_SIZE - 1)) : requestHistory.slice(-CONTEXT_SIZE);
        const context = pageInsight
          ? [{ role: "user", content: `【当前页面上下文】\n${pageInsight.context}` } satisfies Msg, ...recent]
          : recent;
        const res = await api.post("/api/ai/chat", { messages: context });
        const reply = res.data?.reply ?? res.data?.choices?.[0]?.message?.content ?? "抱歉，我暂时无法回答。";
        const aiMsg: Msg = { role: "assistant", content: reply };
        const updated = [...next, aiMsg];
        setMsgs(updated);
        saveHistory(storageKey, updated);
      } catch {
        const errMsg: Msg = { role: "assistant", content: "⚠️ 请求失败，请稍后重试。" };
        const updated = [...next, errMsg];
        setMsgs(updated);
        saveHistory(storageKey, updated);
      } finally {
        setLoading(false);
      }
    },
    [loading, msgs, pageInsight, storageKey]
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  };

  const clearHistory = () => {
    setMsgs([]);
    localStorage.removeItem(storageKey);
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9990,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #4338ca, #0891b2)",
          boxShadow: "0 4px 16px rgba(67,56,202,0.4)",
          border: "none",
          cursor: "pointer",
          fontSize: 24,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.2s",
          transform: open ? "scale(0)" : "scale(1)"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = open ? "scale(0)" : "scale(1)";
        }}
      >
        🤖
      </button>

      <div
        style={{
          position: "fixed",
          bottom: 96,
          right: 24,
          zIndex: 9991,
          width: 380,
          height: 520,
          background: "white",
          borderRadius: 16,
          boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
          border: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column",
          transform: open ? "scale(1)" : "scale(0)",
          transformOrigin: "bottom right",
          opacity: open ? 1 : 0,
          transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1), opacity 0.2s",
          pointerEvents: open ? "auto" : "none"
        }}
      >
        <div
          style={{
            padding: "12px 16px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>🤖 AI 学习助手</div>
            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>基于 DeepSeek，支持结合当前页面内容回答</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={clearHistory}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#9ca3af" }}
              title="清空历史"
            >
              🗑
            </button>
            <button
              onClick={() => setOpen(false)}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#6b7280", lineHeight: 1 }}
            >
              ×
            </button>
          </div>
        </div>

        {pageInsight ? (
          <div style={{ padding: "10px 16px 0" }}>
            <div
              style={{
                borderRadius: 12,
                border: "1px solid #c7d2fe",
                background: "#eef2ff",
                color: "#4338ca",
                padding: "8px 10px",
                fontSize: 12,
                lineHeight: 1.5
              }}
            >
              已识别当前页面：{pageInsight.label}
            </div>
          </div>
        ) : null}

        <div
          ref={listRef}
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 10
          }}
        >
          {msgs.length === 0 ? (
            <div
              style={{
                padding: "10px 14px",
                background: "#f3f4f6",
                borderRadius: 12,
                maxWidth: "85%",
                fontSize: 13,
                lineHeight: 1.6,
                color: "#374151",
                whiteSpace: "pre-line"
              }}
            >
              {WELCOME}
            </div>
          ) : null}

          {msgs.map((m, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: m.role === "user" ? "flex-end" : "flex-start"
              }}
            >
              <div
                style={{
                  padding: "8px 12px",
                  borderRadius: 12,
                  maxWidth: "85%",
                  fontSize: 13,
                  lineHeight: 1.6,
                  background: m.role === "user" ? "#4338ca" : "#f3f4f6",
                  color: m.role === "user" ? "white" : "#111827",
                  wordBreak: "break-word"
                }}
              >
                {m.role === "assistant" ? <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{m.content}</ReactMarkdown> : m.content}
              </div>
            </div>
          ))}

          {loading ? (
            <div style={{ padding: "8px 12px", background: "#f3f4f6", borderRadius: 12, maxWidth: "85%", fontSize: 13, color: "#6b7280" }}>
              AI 思考中<span className="ai-dots">...</span>
            </div>
          ) : null}
        </div>

        <div style={{ padding: "4px 16px 0", display: "flex", gap: 6, overflowX: "auto" }}>
          {quickActions.map((q) => (
            <button
              key={q}
              onClick={() => {
                void send(q);
              }}
              style={{
                padding: "4px 10px",
                borderRadius: 12,
                border: q === PAGE_ACTION ? "1px solid #a5b4fc" : "1px solid #e5e7eb",
                background: q === PAGE_ACTION ? "#eef2ff" : "white",
                fontSize: 12,
                color: q === PAGE_ACTION ? "#4338ca" : "#4b5563",
                cursor: "pointer",
                whiteSpace: "nowrap",
                flexShrink: 0
              }}
            >
              {q}
            </button>
          ))}
        </div>

        <div style={{ padding: "8px 16px 12px", display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
            }}
            onKeyDown={handleKeyDown}
            placeholder="输入你的问题..."
            rows={1}
            style={{
              flex: 1,
              resize: "none",
              border: "1px solid #d1d5db",
              borderRadius: 10,
              padding: "8px 12px",
              fontSize: 13,
              maxHeight: 100,
              outline: "none",
              fontFamily: "inherit",
              lineHeight: 1.5,
              minHeight: 38,
              overflowY: "auto"
            }}
          />
          <button
            onClick={() => {
              void send(input);
            }}
            disabled={loading || !input.trim()}
            style={{
              padding: "8px 14px",
              borderRadius: 10,
              background: loading || !input.trim() ? "#d1d5db" : "#4338ca",
              color: "white",
              border: "none",
              cursor: loading ? "wait" : "pointer",
              fontSize: 13,
              fontWeight: 600
            }}
          >
            发送
          </button>
        </div>
      </div>
    </>
  );
}
