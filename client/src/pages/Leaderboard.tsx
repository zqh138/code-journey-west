import type { LeaderboardRow } from "../hooks/usePractice";
import type { PointsLeaderboardRow } from "../hooks/usePoints";
import { useState, type ReactNode } from "react";
import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import { useAuth } from "../hooks/useAuth";
import { useLeaderboard, useMeStats } from "../hooks/usePractice";
import { usePointsLeaderboard } from "../hooks/usePoints";

function badgeEmoji(badge: string) {
  if (badge === "diamond") return "💠";
  if (badge === "platinum") return "💎";
  if (badge === "gold") return "🥇";
  if (badge === "silver") return "🥈";
  return "🥉";
}

function badgeLabel(badge: string) {
  const m: Record<string, string> = {
    diamond: "钻石",
    platinum: "铂金",
    gold: "黄金",
    silver: "白银",
    bronze: "青铜"
  };
  return m[badge] ?? badge;
}

function DifficultyBreakdown({ e, m, h }: { e: number; m: number; h: number }) {
  const t = e + m + h;
  const safe = t > 0 ? t : 1;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-2 w-full max-w-[160px] overflow-hidden rounded-full bg-[var(--bg2)] ring-1 ring-[var(--border)]">
        {t > 0 ? (
          <>
            <div className="bg-emerald-500 transition-all" style={{ width: `${(e / safe) * 100}%` }} title={`简单 ${e}`} />
            <div className="bg-amber-500 transition-all" style={{ width: `${(m / safe) * 100}%` }} title={`中等 ${m}`} />
            <div className="bg-rose-500 transition-all" style={{ width: `${(h / safe) * 100}%` }} title={`困难 ${h}`} />
          </>
        ) : (
          <div className="h-full w-full bg-[var(--border)]/50" />
        )}
      </div>
      <div className="flex flex-wrap gap-1 text-[11px] font-medium tabular-nums">
        <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-emerald-800 ring-1 ring-emerald-200/80">简 {e}</span>
        <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-amber-900 ring-1 ring-amber-200/80">中 {m}</span>
        <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-rose-800 ring-1 ring-rose-200/80">难 {h}</span>
      </div>
    </div>
  );
}

function PodiumSolving({ row, accent }: { row: LeaderboardRow; accent: "gold" | "silver" | "bronze" }) {
  const styles = {
    gold: "border-amber-300/90 bg-gradient-to-b from-amber-50 via-amber-50/80 to-[var(--surface)] shadow-[0_12px_40px_-12px_rgba(245,158,11,0.45)] ring-1 ring-amber-200/60 md:min-h-[200px]",
    silver: "border-slate-300/80 bg-gradient-to-b from-slate-100/90 to-[var(--surface)] shadow-md ring-1 ring-slate-200/80 md:min-h-[176px]",
    bronze: "border-orange-300/80 bg-gradient-to-b from-orange-50/90 to-[var(--surface)] shadow-md ring-1 ring-orange-200/70 md:min-h-[176px]"
  };
  const medals = { gold: "🥇", silver: "🥈", bronze: "🥉" };
  return (
    <div className={`relative flex flex-col rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xl">{medals[accent]}</span>
        <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[var(--muted)] ring-1 ring-[var(--border)]">
          #{row.rank}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="ring-2 ring-[var(--accent)]/20 ring-offset-2 ring-offset-[var(--surface)] rounded-full">
          <Avatar name={row.name} size={accent === "gold" ? 48 : 42} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-bold text-[var(--text)]">{row.name}</div>
          <div className="truncate font-mono text-[11px] text-[var(--muted)]">{row.email}</div>
        </div>
      </div>
      <div className="mt-auto pt-6">
        <div className="font-mono text-3xl font-black tabular-nums tracking-tight text-[var(--accent)] md:text-4xl">{row.totalSolved}</div>
        <div className="mt-0.5 text-xs font-medium text-[var(--muted)]">总解题数</div>
        <div className="mt-3">
          <DifficultyBreakdown e={row.easySolved} m={row.mediumSolved} h={row.hardSolved} />
        </div>
      </div>
    </div>
  );
}

function PodiumPoints({ row, accent }: { row: PointsLeaderboardRow; accent: "gold" | "silver" | "bronze" }) {
  const styles = {
    gold: "border-amber-300/90 bg-gradient-to-b from-amber-50 via-amber-50/80 to-[var(--surface)] shadow-[0_12px_40px_-12px_rgba(245,158,11,0.45)] ring-1 ring-amber-200/60 md:min-h-[200px]",
    silver: "border-slate-300/80 bg-gradient-to-b from-slate-100/90 to-[var(--surface)] shadow-md ring-1 ring-slate-200/80 md:min-h-[176px]",
    bronze: "border-orange-300/80 bg-gradient-to-b from-orange-50/90 to-[var(--surface)] shadow-md ring-1 ring-orange-200/70 md:min-h-[176px]"
  };
  const medals = { gold: "🥇", silver: "🥈", bronze: "🥉" };
  return (
    <div className={`relative flex flex-col rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xl">{medals[accent]}</span>
        <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-[var(--muted)] ring-1 ring-[var(--border)]">
          #{row.rank}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="ring-2 ring-[var(--accent)]/20 ring-offset-2 ring-offset-[var(--surface)] rounded-full">
          <Avatar name={row.name} size={accent === "gold" ? 48 : 42} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 truncate text-base font-bold text-[var(--text)]">
            <span className="truncate">{row.name}</span>
            <span className="shrink-0 text-lg">{badgeEmoji(row.badge)}</span>
          </div>
          <div className="truncate font-mono text-[11px] text-[var(--muted)]">{row.email}</div>
        </div>
      </div>
      <div className="mt-auto pt-6">
        <div className="font-mono text-3xl font-black tabular-nums tracking-tight text-[var(--accent)] md:text-4xl">{row.totalPoints}</div>
        <div className="mt-0.5 text-xs font-medium text-[var(--muted)]">总积分</div>
        <div className="mt-3">
          <span className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg2)] px-2.5 py-1 text-xs font-semibold text-[var(--text2)]">
            {badgeLabel(row.badge)}
          </span>
        </div>
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition",
        active
          ? "bg-[var(--accent)] text-white shadow-md shadow-[var(--accent)]/25"
          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text2)] hover:border-[var(--border2)] hover:bg-[var(--bg2)]"
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export default function Leaderboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"solving" | "points">("solving");
  const lb = useLeaderboard(20);
  const plb = usePointsLeaderboard(20);
  const meStats = useMeStats();

  const items = lb.data ?? [];
  const pitems = plb.data ?? [];

  const getSolving = (i: number) => items[i];
  const getPoints = (i: number) => pitems[i];

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="bg-gradient-to-b from-[var(--bg)] via-[var(--bg)] to-[var(--bg2)] px-6 pb-12">
        <div className="mx-auto max-w-6xl space-y-8 pt-2">
          <header className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm md:flex md:items-start md:justify-between md:gap-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Leaderboard</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)] md:text-3xl">排行榜</h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                数据约每小时自动同步。你当前的解题排名：
                <span className="ml-1 font-mono font-bold text-[var(--text)]">#{meStats.data?.rank ?? "—"}</span>
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 md:mt-0 md:shrink-0">
              <TabBtn active={tab === "solving"} onClick={() => setTab("solving")}>
                <span aria-hidden>🎯</span> 解题榜
              </TabBtn>
              <TabBtn active={tab === "points"} onClick={() => setTab("points")}>
                <span aria-hidden>⭐</span> 积分榜
              </TabBtn>
            </div>
          </header>

          {tab === "solving" && (
            <>
              <section aria-label="前三名">
                <h2 className="mb-4 text-sm font-semibold text-[var(--text)]">本周领先</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
                  <div className="md:order-1">
                    {getSolving(1) ? <PodiumSolving row={getSolving(1)!} accent="silver" /> : <div className="rounded-2xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">暂无第 2 名</div>}
                  </div>
                  <div className="md:order-2">
                    {getSolving(0) ? <PodiumSolving row={getSolving(0)!} accent="gold" /> : <div className="rounded-2xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">暂无榜首</div>}
                  </div>
                  <div className="md:order-3">
                    {getSolving(2) ? <PodiumSolving row={getSolving(2)!} accent="bronze" /> : <div className="rounded-2xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">暂无第 3 名</div>}
                  </div>
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
                {lb.isLoading ? <div className="p-10 text-center text-[var(--muted)]">加载中…</div> : null}
                {lb.isError ? <div className="p-10 text-center font-medium text-red-600">排行榜加载失败，请稍后刷新</div> : null}
                {!lb.isLoading && !lb.isError && items.length === 0 ? (
                  <div className="p-12 text-center text-[var(--muted)]">还没有人上榜，去做几道题吧。</div>
                ) : null}
                {!lb.isLoading && !lb.isError && items.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[880px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border)] bg-[var(--bg2)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                          <th className="whitespace-nowrap px-4 py-3.5">排名</th>
                          <th className="whitespace-nowrap px-4 py-3.5">用户</th>
                          <th className="whitespace-nowrap px-4 py-3.5">总解题</th>
                          <th className="whitespace-nowrap px-4 py-3.5">积分</th>
                          <th className="min-w-[200px] px-4 py-3.5">难度分布</th>
                          <th className="whitespace-nowrap px-4 py-3.5">加入时间</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {items.map((row) => {
                          const mine = row.id === user?.id;
                          return (
                            <tr
                              key={row.id}
                              className={[
                                "transition-colors",
                                mine ? "bg-[var(--accent-lt)]/60" : "hover:bg-[var(--bg2)]/80"
                              ].join(" ")}
                            >
                              <td className="px-4 py-3.5 font-mono text-xs font-bold tabular-nums text-[var(--text2)]">#{row.rank}</td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <Avatar name={row.name} size={30} />
                                  <span className="font-medium text-[var(--text)]">{row.name}</span>
                                  {mine ? (
                                    <span className="rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">我</span>
                                  ) : null}
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-mono font-semibold tabular-nums text-[var(--accent)]">{row.totalSolved}</td>
                              <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[var(--text2)]">{row.practicePoints ?? 0}</td>
                              <td className="px-4 py-3.5">
                                <DifficultyBreakdown e={row.easySolved} m={row.mediumSolved} h={row.hardSolved} />
                              </td>
                              <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[var(--muted)]">{new Date(row.createdAt).toLocaleDateString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </section>
            </>
          )}

          {tab === "points" && (
            <>
              <section aria-label="前三名">
                <h2 className="mb-4 text-sm font-semibold text-[var(--text)]">积分领先</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
                  <div className="md:order-1">
                    {getPoints(1) ? <PodiumPoints row={getPoints(1)!} accent="silver" /> : <div className="rounded-2xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">暂无第 2 名</div>}
                  </div>
                  <div className="md:order-2">
                    {getPoints(0) ? <PodiumPoints row={getPoints(0)!} accent="gold" /> : <div className="rounded-2xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">暂无榜首</div>}
                  </div>
                  <div className="md:order-3">
                    {getPoints(2) ? <PodiumPoints row={getPoints(2)!} accent="bronze" /> : <div className="rounded-2xl border border-dashed border-[var(--border2)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">暂无第 3 名</div>}
                  </div>
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
                {plb.isLoading ? <div className="p-10 text-center text-[var(--muted)]">加载中…</div> : null}
                {plb.isError ? <div className="p-10 text-center font-medium text-red-600">排行榜加载失败，请稍后刷新</div> : null}
                {!plb.isLoading && !plb.isError && pitems.length === 0 ? (
                  <div className="p-12 text-center text-[var(--muted)]">还没有积分记录。</div>
                ) : null}
                {!plb.isLoading && !plb.isError && pitems.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border)] bg-[var(--bg2)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                          <th className="whitespace-nowrap px-4 py-3.5">排名</th>
                          <th className="whitespace-nowrap px-4 py-3.5">用户</th>
                          <th className="whitespace-nowrap px-4 py-3.5">总积分</th>
                          <th className="whitespace-nowrap px-4 py-3.5">徽章</th>
                          <th className="min-w-[200px] px-4 py-3.5">邮箱</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border)]">
                        {pitems.map((row) => {
                          const mine = row.id === user?.id;
                          return (
                            <tr
                              key={row.id}
                              className={[
                                "transition-colors",
                                mine ? "bg-[var(--accent-lt)]/60" : "hover:bg-[var(--bg2)]/80"
                              ].join(" ")}
                            >
                              <td className="px-4 py-3.5 font-mono text-xs font-bold tabular-nums text-[var(--text2)]">#{row.rank}</td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <Avatar name={row.name} size={30} />
                                  <span className="font-medium text-[var(--text)]">{row.name}</span>
                                  {mine ? (
                                    <span className="rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">我</span>
                                  ) : null}
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-mono text-base font-bold tabular-nums text-[var(--accent)]">{row.totalPoints}</td>
                              <td className="px-4 py-3.5">
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg2)] px-2.5 py-1 text-xs font-semibold text-[var(--text2)]">
                                  <span>{badgeEmoji(row.badge)}</span>
                                  {badgeLabel(row.badge)}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs text-[var(--muted)]">{row.email}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
