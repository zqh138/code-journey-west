import { useState } from "react";
import Navbar from "../components/Navbar";
import { useReports, useCurrentReport, useGenerateReport } from "../hooks/useReports";

function diffIcon(cur: number, prev: number) {
  if (cur > prev) return { text: `↑${cur - prev}`, color: "#16a34a" };
  if (cur < prev) return { text: `↓${prev - cur}`, color: "#dc2626" };
  return { text: "—", color: "#9ca3af" };
}

function formatWeek(ws: string) {
  const d = new Date(ws + "T00:00:00");
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const end = new Date(d);
  end.setDate(end.getDate() + 6);
  return `${m}月${day}日 - ${end.getMonth() + 1}月${end.getDate()}日`;
}

export default function Reports() {
  const current = useCurrentReport();
  const history = useReports();
  const gen = useGenerateReport();
  const [expanded, setExpanded] = useState<string | null>(null);

  const cur = current.data?.current;
  const prev = current.data?.previous;
  const highlights: string[] = cur ? (Array.isArray(cur.highlights) ? cur.highlights : []) : [];

  return (
    <div className="min-h-full sf-content-layer">
      <Navbar />
      <div className="px-6 pb-10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">📳 学习报告</div>
            <div className="text-sm" style={{ color: "#6b7280" }}>每周自动生成，记录你的学习足迹</div>
          </div>
          <button className="btn-primary" onClick={() => gen.mutate()} disabled={gen.isPending}>
            {gen.isPending ? "生成中..." : "生成本周报告"}
          </button>
        </div>

        {cur && (
          <div className="glass rounded-2xl p-6">
            <div className="text-lg font-bold">📳 本周学习报告</div>
            <div className="text-sm" style={{ color: "#6b7280" }}>{formatWeek(cur.weekStart)}</div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginTop: 16 }}>
              {[
                { label: "完成节点", value: cur.nodesCompleted, prev: prev?.nodesCompleted ?? 0, unit: "个" },
                { label: "刷题正确", value: cur.quizCorrect, prev: prev?.quizCorrect ?? 0, unit: "题" },
                { label: "打卡天数", value: cur.checkInDays, prev: prev?.checkInDays ?? 0, unit: "天" },
                { label: "获得积分", value: cur.pointsEarned, prev: prev?.pointsEarned ?? 0, unit: "分" }
              ].map(c => {
                const d = diffIcon(c.value, c.prev);
                return (
                  <div key={c.label} className="glass rounded-xl p-4">
                    <div style={{ fontSize: 13, color: "#6b7280" }}>{c.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "JetBrains Mono, monospace", marginTop: 4 }}>{c.value}</div>
                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      <span style={{ color: d.color }}>{d.text}</span>
                      <span style={{ color: "#9ca3af", marginLeft: 4 }}>vs 上周</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {highlights.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>本周亮点</div>
                {highlights.map((h, i) => (
                  <div key={i} style={{ padding: "6px 0", fontSize: 14, color: "#374151" }}>{h}</div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="glass rounded-2xl p-5">
          <div className="font-semibold mb-4">历史报告</div>
          {history.isLoading && <div style={{ color: "#6b7280" }}>加载中...</div>}
          {(history.data ?? []).length === 0 && !history.isLoading && (
            <div style={{ color: "#6b7280", fontSize: 14 }}>暂无历史报告，点击"生成本周报告"创建第一份。</div>
          )}
          {(history.data ?? []).map(r => (
            <div key={r.id} style={{ borderBottom: "1px solid var(--border)", padding: "12px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                <div>
                  <div style={{ fontWeight: 600 }}>{formatWeek(r.weekStart)}</div>
                  <div style={{ fontSize: 13, color: "#6b7280" }}>节点{r.nodesCompleted} · 刷题{r.quizCorrect} · 打卡{r.checkInDays}天 · {r.pointsEarned}分</div>
                </div>
                <span style={{ color: "#6b7280" }}>{expanded === r.id ? "▾" : "▸"}</span>
              </div>
              {expanded === r.id && (
                <div style={{ marginTop: 8, padding: "8px 12px", background: "var(--bg2)", borderRadius: 8, fontSize: 13, color: "#6b7280" }}>
                  <div>完成节点: {r.nodesCompleted} · 刷题正确: {r.quizCorrect} · 项目完成: {r.projectsDone}</div>
                  <div>打卡天数: {r.checkInDays} · 获得积分: {r.pointsEarned}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
