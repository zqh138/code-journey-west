import { useState, useMemo } from "react";
import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import { useAuth } from "../hooks/useAuth";
import { useDashboardStats } from "../hooks/useRoadmap";
import { usePointsMe, usePointsHistory, usePointsBadges } from "../hooks/usePoints";
import { useCheckinHistory, useCheckinStatus } from "../hooks/useCheckin";

function formatDate(d: string | Date) {
  const dt = typeof d === "string" ? new Date(d) : d;
  return dt.toLocaleString();
}

function badgeEmoji(b: string) {
  if (b === "diamond") return "💠";
  if (b === "platinum") return "💎";
  if (b === "gold") return "🥇";
  if (b === "silver") return "🥈";
  return "🥉";
}

function badgeLabel(b: string) {
  if (b === "diamond") return "钻石";
  if (b === "platinum") return "铂金";
  if (b === "gold") return "黄金";
  if (b === "silver") return "白银";
  return "青铜";
}

function HeatMap({ data }: { data: { date: string; points: number }[] }) {
  const dataMap = useMemo(() => {
    const m = new Map<string, number>();
    data.forEach(d => m.set(d.date, d.points));
    return m;
  }, [data]);

  const weeks = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const start = new Date(year, 0, 1);
    while (start.getDay() !== 0) start.setDate(start.getDate() - 1);
    const ws: { date: string; level: number }[][] = [];
    let current = new Date(start);
    while (current <= now || ws.length < 53) {
      const week: { date: string; level: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const ds = current.toISOString().slice(0, 10);
        const has = dataMap.has(ds);
        week.push({ date: ds, level: has ? 1 : 0 });
        current.setDate(current.getDate() + 1);
      }
      ws.push(week);
      if (current > now && ws.length >= 53) break;
    }
    return ws;
  }, [dataMap]);

  const totalDays = data.length;
  const [tooltip, setTooltip] = useState<string | null>(null);

  return (
    <div>
      <div style={{ display: "flex", gap: 2, overflowX: "auto", paddingBottom: 8 }}>
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {week.map((day, di) => (
              <div
                key={day.date}
                title={day.level ? `${day.date}：已打卡` : day.date}
                onMouseEnter={() => setTooltip(day.level ? `${day.date}：已打卡，获得5积分` : `${day.date}：未打卡`)}
                onMouseLeave={() => setTooltip(null)}
                style={{
                  width: 10, height: 10, borderRadius: 2,
                  background: day.level ? "#216e39" : "#ebedf0",
                  cursor: "pointer"
                }}
              />
            ))}
          </div>
        ))}
      </div>
      {tooltip && <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>{tooltip}</div>}
      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 8 }}>今年共打卡 {totalDays} 天</div>
    </div>
  );
}

export default function Profile() {
  const { user, logout, updateName } = useAuth();
  const stats = useDashboardStats();
  const pointsMe = usePointsMe();
  const pointsHistory = usePointsHistory();
  const badges = usePointsBadges();
  const checkinHistory = useCheckinHistory();
  const checkinStatus = useCheckinStatus();

  const [name, setName] = useState(user?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const createdAt = user?.createdAt ?? null;

  const pm = pointsMe.data;

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10 space-y-6">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-5 space-y-4">
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <Avatar name={user?.name ?? "User"} size={54} />
                <div className="min-w-0">
                  <div className="text-xl font-bold truncate">{user?.name ?? "—"}</div>
                  <div className="text-sm font-mono text-white/60 truncate">{user?.email ?? ""}</div>
                  {createdAt ? <div className="text-xs font-mono text-white/40 mt-1">注册时间：{formatDate(createdAt)}</div> : null}
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div>
                  <div className="text-sm text-white/70">用户名</div>
                  <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                {msg ? <div className="text-sm text-white/70">{msg}</div> : null}
                <div className="flex gap-2">
                  <button className="btn-primary flex-1" disabled={busy}
                    onClick={async () => {
                      setBusy(true); setMsg(null);
                      try { await updateName(name.trim()); setMsg("已保存"); }
                      catch (e: any) { setMsg(e?.response?.data?.message ?? e?.message ?? "保存失败"); }
                      finally { setBusy(false); }
                    }}
                  >{busy ? "保存中..." : "保存"}</button>
                  <button className="btn-ghost" onClick={() => { logout(); window.location.href = "/login"; }}>退出</button>
                </div>
              </div>
            </div>

            {/* Badge & Points card */}
            {pm && (
              <div className="glass rounded-2xl p-5">
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{
                    width: 72, height: 72, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 36, background: pm.badge === "diamond" ? "linear-gradient(135deg, #60a5fa, #a78bfa)" : pm.badge === "platinum" ? "linear-gradient(135deg, #94a3b8, #cbd5e1)" : pm.badge === "gold" ? "linear-gradient(135deg, #fbbf24, #f59e0b)" : pm.badge === "silver" ? "linear-gradient(135deg, #d1d5db, #9ca3af)" : "linear-gradient(135deg, #b45309, #92400e)",
                    boxShadow: `0 0 24px ${pm.badge === "diamond" ? "rgba(96,165,250,0.4)" : pm.badge === "platinum" ? "rgba(148,163,184,0.4)" : pm.badge === "gold" ? "rgba(251,191,36,0.4)" : pm.badge === "silver" ? "rgba(209,213,219,0.4)" : "rgba(180,83,9,0.3)"}`
                  }}>{badgeEmoji(pm.badge)}</div>
                  <div>
                    <div style={{ fontSize: 13, color: "#6b7280" }}>{badgeLabel(pm.badge)}等级</div>
                    <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "JetBrains Mono, monospace" }}>{pm.totalPoints}</div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>总积分</div>
                  </div>
                </div>
                {pm.nextBadge && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280", marginBottom: 4 }}>
                      <span>距 {badgeLabel(pm.nextBadge)} 还差 {pm.nextThreshold - pm.totalPoints} 分</span>
                      <span>{pm.progress}%</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: "var(--bg2)", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pm.progress}%`, borderRadius: 3, background: "var(--accent, #6366f1)", transition: "width 0.3s" }} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "路径数", value: stats.data?.roadmapsCount ?? "—" },
                { label: "完成节点", value: stats.data?.doneNodesCount ?? "—" },
                { label: "学习天数", value: stats.data?.registeredDays ?? "—" }
              ].map((c) => (
                <div key={c.label} className="glass rounded-2xl p-4">
                  <div className="text-sm text-white/60 font-mono">{c.label}</div>
                  <div className="mt-2 text-3xl font-bold">{c.value}</div>
                </div>
              ))}
            </div>

            {/* GitHub-style heatmap */}
            <div className="glass rounded-2xl p-5">
              <div className="font-semibold mb-3">📅 打卡热力图</div>
              <HeatMap data={checkinHistory.data ?? []} />
              <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 12, color: "#6b7280" }}>
                <span>当前连续 {checkinStatus.data?.currentStreak ?? 0} 天</span>
                <span>历史最长 {checkinStatus.data?.longestStreak ?? 0} 天</span>
              </div>
            </div>

            {/* Achievement badges wall */}
            <div className="glass rounded-2xl p-5">
              <div className="font-semibold mb-3">🏆 成就徽章</div>
              {(badges.data ?? []).length === 0 ? (
                <div style={{ fontSize: 13, color: "#6b7280" }}>暂无成就，完成各种学习任务来解锁！</div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 }}>
                  {(badges.data ?? []).map(b => (
                    <div key={b.id} className="glass rounded-xl p-3" style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 24 }}>{b.label?.slice(0, 2) ?? "🏅"}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{b.label ?? b.type}</div>
                      <div style={{ fontSize: 10, color: "#6b7280" }}>{new Date(b.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Points history */}
            <div className="glass rounded-2xl p-5">
              <div className="font-semibold mb-3">📝 积分历史（最近20条）</div>
              {(pointsHistory.data ?? []).length === 0 ? (
                <div style={{ fontSize: 13, color: "#6b7280" }}>暂无积分记录</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {(pointsHistory.data ?? []).map(h => (
                    <div key={h.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", borderBottom: "1px solid var(--border)" }}>
                      <span>{h.label ?? h.type}</span>
                      <span style={{ fontFamily: "JetBrains Mono, monospace", color: h.points > 0 ? "#16a34a" : "#6b7280" }}>+{h.points}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

