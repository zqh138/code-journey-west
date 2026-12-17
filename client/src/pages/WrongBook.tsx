import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useWrongBook, useWrongBookStats } from "../hooks/useWrongBook";

const LANG_OPTIONS = ["", "javascript", "python", "java", "go", "cpp"];
const DIFF_OPTIONS = ["", "easy", "medium", "hard"];

function statusLabel(status: string) {
  if (status === "due_today") {
    return { text: "今日复习", color: "#f59e0b", bg: "rgba(245,158,11,0.15)" };
  }
  if (status === "mastered") {
    return { text: "已掌握", color: "#10b981", bg: "rgba(16,185,129,0.15)" };
  }
  return { text: "待复习", color: "#6b7280", bg: "rgba(107,114,128,0.15)" };
}

function difficultyLabel(difficulty: string) {
  if (difficulty === "easy") return "简单";
  if (difficulty === "medium") return "中等";
  return "困难";
}

function actionLabel(status: string) {
  if (status === "due_today") return "去复习";
  if (status === "mastered") return "查看题目";
  return "开始复习";
}

export default function WrongBook() {
  const [lang, setLang] = useState("");
  const [diff, setDiff] = useState("");
  const [status, setStatus] = useState("");

  const wrongBook = useWrongBook({
    language: lang || undefined,
    difficulty: diff || undefined,
    status: status || undefined,
  });
  const stats = useWrongBookStats();

  const summary = stats.data;

  return (
    <div className="min-h-full sf-content-layer">
      <Navbar />

      <div className="px-6 pb-10 space-y-6">
        <div className="text-2xl font-bold">错题本</div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
          <div className="glass rounded-xl p-4">
            <div style={{ fontSize: 13, color: "#6b7280" }}>错题总数</div>
            <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "JetBrains Mono, monospace" }}>
              {summary?.total ?? 0}
            </div>
          </div>
          <div className="glass rounded-xl p-4" style={{ borderColor: "#f59e0b" }}>
            <div style={{ fontSize: 13, color: "#f59e0b" }}>今日待复习</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                fontFamily: "JetBrains Mono, monospace",
                color: "#f59e0b",
              }}
            >
              {summary?.dueToday ?? 0}
            </div>
          </div>
          <div className="glass rounded-xl p-4">
            <div style={{ fontSize: 13, color: "#10b981" }}>已掌握</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                fontFamily: "JetBrains Mono, monospace",
                color: "#10b981",
              }}
            >
              {summary?.mastered ?? 0}
            </div>
          </div>
        </div>

        {(summary?.dueToday ?? 0) > 0 && (
          <div
            className="glass rounded-2xl p-5"
            style={{ borderLeft: "3px solid #f59e0b", background: "rgba(245,158,11,0.06)" }}
          >
            <div style={{ fontWeight: 700, fontSize: 16 }}>今天有 {summary?.dueToday} 道题需要复习</div>
            <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
              现在正是回看这些题目的合适时间。
            </div>
            <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => setStatus("due_today")}>
              只看今日复习
            </button>
          </div>
        )}

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <select className="input" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="">全部语言</option>
            {LANG_OPTIONS.filter(Boolean).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select className="input" value={diff} onChange={(e) => setDiff(e.target.value)}>
            <option value="">全部难度</option>
            {DIFF_OPTIONS.filter(Boolean).map((item) => (
              <option key={item} value={item}>
                {difficultyLabel(item)}
              </option>
            ))}
          </select>

          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">全部状态</option>
            <option value="due_today">今日复习</option>
            <option value="future">待复习</option>
            <option value="mastered">已掌握</option>
          </select>
        </div>

        {wrongBook.isLoading ? <div style={{ color: "#6b7280" }}>加载中...</div> : null}

        {(wrongBook.data?.items ?? []).length === 0 && !wrongBook.isLoading && (
          <div className="glass rounded-2xl p-8" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>📚</div>
            <div style={{ fontWeight: 600 }}>没有错题记录</div>
            <div style={{ color: "#6b7280", fontSize: 13, marginTop: 4 }}>
              {status === "due_today" ? "今天没有待复习题目。" : "去刷题吧，做错的题会自动加入错题本。"}
            </div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(wrongBook.data?.items ?? []).map((item) => {
            const badge = statusLabel(item.status);

            return (
              <div
                key={item.submissionId}
                className="glass rounded-xl p-4"
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
              >
                <Link
                  to={`/practice/${item.questionId}`}
                  style={{ flex: 1, minWidth: 0, textDecoration: "none", color: "inherit" }}
                  title="打开这道题"
                >
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</div>

                  <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 6,
                        fontSize: 11,
                        background: "rgba(99,102,241,0.15)",
                        color: "#6366f1",
                      }}
                    >
                      {item.language}
                    </span>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 6,
                        fontSize: 11,
                        background: "rgba(255,255,255,0.1)",
                        color: "#9ca3af",
                      }}
                    >
                      {difficultyLabel(item.difficulty)}
                    </span>
                    <span style={{ padding: "2px 8px", borderRadius: 6, fontSize: 11, color: "#ef4444" }}>
                      错 {item.wrongCount} 次
                    </span>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 6,
                        fontSize: 11,
                        background: badge.bg,
                        color: badge.color,
                      }}
                    >
                      {badge.text}
                    </span>
                  </div>

                  {item.nextReviewDate && item.status !== "mastered" && (
                    <div style={{ marginTop: 4, fontSize: 11, color: "#9ca3af" }}>
                      下次复习：{new Date(item.nextReviewDate).toLocaleDateString()}
                    </div>
                  )}
                </Link>

                <Link
                  to={`/practice/${item.questionId}`}
                  className={item.status === "due_today" ? "btn-primary" : "btn-ghost"}
                  style={{ fontSize: 13, padding: "6px 14px", flexShrink: 0 }}
                >
                  {actionLabel(item.status)}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
