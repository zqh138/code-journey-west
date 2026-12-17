import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AIGenerateModal from "../components/AIGenerateModal";
import Navbar from "../components/Navbar";
import { useAuth } from "../hooks/useAuth";
import { useAIGenerate, useDashboardStats, useDeleteRoadmap, useRoadmaps } from "../hooks/useRoadmap";
import { useDailyQuestion, useMeStats } from "../hooks/usePractice";
import { useCheckinStatus, useDoCheckin } from "../hooks/useCheckin";
import { usePointsMe } from "../hooks/usePoints";
import { useWrongBookStats } from "../hooks/useWrongBook";
import { getLanguageInfo, getPrimaryLanguage } from "../lib/language";

function percent(done: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function levelFromXp(xp: number) {
  const safe = Math.max(0, Math.floor(xp || 0));
  const level = Math.floor(safe / 100) + 1;
  const inLevel = safe % 100;
  const toNext = 100 - inLevel;
  const progress = Math.round((inLevel / 100) * 100);
  return { level, inLevel, toNext, progress, xp: safe };
}

export default function Dashboard() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const ctaTriggerRef = useRef<HTMLDivElement | null>(null);
  const heroTriggerRef = useRef<HTMLDivElement | null>(null);
  const emptyTriggerRef = useRef<HTMLDivElement | null>(null);

  const roadmaps = useRoadmaps();
  const deleteRoadmap = useDeleteRoadmap();
  const stats = useDashboardStats();
  const mePractice = useMeStats();
  const daily = useDailyQuestion();
  const ai = useAIGenerate();
  const checkinStatus = useCheckinStatus();
  const doCheckin = useDoCheckin();
  const pointsMe = usePointsMe();
  const wrongStats = useWrongBookStats();

  const [openTarget, setOpenTarget] = useState<"cta" | "hero" | "empty" | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [presetTopic, setPresetTopic] = useState("");
  const [presetLevel, setPresetLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");

  useEffect(() => {
    const topic = searchParams.get("createTopic");
    const level = searchParams.get("createLevel");
    if (!topic) return;

    setPresetTopic(topic);
    setPresetLevel(level === "intermediate" || level === "advanced" ? level : "beginner");
    setOpenTarget("hero");
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const onGenerate = useMemo(
    () => async (topic: string, level: "beginner" | "intermediate" | "advanced") => {
      setAiError(null);
      try {
        const res = await ai.mutateAsync({ topic, level });
        setOpenTarget(null);
        nav(`/roadmaps/${res.id}`);
      } catch (e: any) {
        setAiError(e?.response?.data?.message ?? e?.message ?? "生成失败");
      }
    },
    [ai, nav]
  );

  const toggleGeneratePopover = (target: "cta" | "hero" | "empty") => {
    setAiError(null);
    setOpenTarget((current) => (current === target ? null : target));
  };

  const closeGeneratePopover = () => setOpenTarget(null);

  const langInfo = getLanguageInfo(getPrimaryLanguage());

  const totalXp = pointsMe.data?.totalPoints ?? 0;
  const lvl = levelFromXp(totalXp);
  const streak = checkinStatus.data?.currentStreak ?? mePractice.data?.dailyStreak ?? 0;

  const primaryRoadmap = (roadmaps.data ?? [])[0];
  const primaryRoadmapProgress = primaryRoadmap ? percent(primaryRoadmap.doneCount, primaryRoadmap.nodeCount) : 0;

  const todayTasks = [
    {
      key: "checkin",
      title: "每日签到",
      desc: "保持学习连贯性",
      reward: "+5 XP",
      done: !!checkinStatus.data?.checkedIn,
      cta: checkinStatus.data?.checkedIn ? "已完成" : doCheckin.isPending ? "签到中..." : "立即签到",
      action: () => doCheckin.mutate(),
      disabled: !!checkinStatus.data?.checkedIn || doCheckin.isPending,
    },
    {
      key: "daily",
      title: "每日一题",
      desc: daily.data?.question?.title ? daily.data.question.title : "刷一道题，保持手感",
      reward: "+10 XP",
      done: false,
      cta: daily.data?.question ? "去作答" : "打开题库",
      href: daily.data?.question ? `/practice/${daily.data.question.id}` : "/practice",
    },
    {
      key: "review",
      title: "错题复习",
      desc: `今日待复习 ${wrongStats.data?.dueToday ?? 0} 题`,
      reward: "+8 XP",
      done: (wrongStats.data?.dueToday ?? 0) === 0,
      cta: (wrongStats.data?.dueToday ?? 0) === 0 ? "已清空" : "去复习",
      href: "/wrong-book",
    },
  ] as const;

  const doneTasks = todayTasks.filter((t) => t.done).length;
  const taskProgress = Math.round((doneTasks / todayTasks.length) * 100);

  const badges = [
    {
      key: "streak3",
      label: "连续学 3 天",
      earned: streak >= 3,
      tone: "sun",
    },
    {
      key: "streak7",
      label: "连续学 7 天",
      earned: streak >= 7,
      tone: "fire",
    },
    {
      key: "nodes10",
      label: "完成 10 节点",
      earned: (stats.data?.doneNodesCount ?? 0) >= 10,
      tone: "leaf",
    },
    {
      key: "xp200",
      label: "累计 200 XP",
      earned: totalXp >= 200,
      tone: "sky",
    },
  ] as const;

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10 pt-2">
        <div className="mx-auto max-w-6xl space-y-6">
          <section
            className={`glass rounded-2xl p-6 relative ${openTarget === "cta" || openTarget === "hero" ? "z-30" : "z-0"}`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight text-[var(--text)]">学习仪表盘</h1>
                  <span className="dash-chip dash-chip-leaf" title="持续学习会解锁更多徽章与奖励">
                    <span aria-hidden>🎯</span> 养成计划
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--text2)]">
                  {langInfo ? `主学习路线：${langInfo.name}` : "先选择你的主语言，然后开始第一条学习路线。"}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="dash-mini">
                    <div className="dash-mini-top">
                      <span className="dash-mini-k">等级</span>
                      <span className="dash-chip dash-chip-sky" title={`距离下一等级还差 ${lvl.toNext} XP`}>
                        <span aria-hidden>⭐</span> Lv.{lvl.level}
                      </span>
                    </div>
                    <div className="mt-2 dash-progress">
                      <div className="dash-progress-fill dash-progress-fill-sky" style={{ width: `${clamp(lvl.progress, 0, 100)}%` }} />
                    </div>
                    <div className="mt-2 text-xs text-[var(--muted)]">
                      本级 {lvl.inLevel}/100 · 距离升级 {lvl.toNext} XP
                    </div>
                  </div>

                  <div className="dash-mini">
                    <div className="dash-mini-top">
                      <span className="dash-mini-k">连续学习</span>
                      <span className="dash-chip dash-chip-fire dash-pulse" title="每天签到可保持连续">
                        <span aria-hidden>🔥</span> {streak} 天
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-[var(--text)] font-semibold">今天也别断哦</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">最长连击：{checkinStatus.data?.longestStreak ?? 0} 天</div>
                  </div>

                  <div className="dash-mini">
                    <div className="dash-mini-top">
                      <span className="dash-mini-k">今日任务</span>
                      <span className="dash-chip dash-chip-sun" title="完成任务会获得 XP，并推动你的成长">
                        <span aria-hidden>🎯</span> {doneTasks}/{todayTasks.length}
                      </span>
                    </div>
                    <div className="mt-2 dash-progress">
                      <div className="dash-progress-fill dash-progress-fill-sun" style={{ width: `${clamp(taskProgress, 0, 100)}%` }} />
                    </div>
                    <div className="mt-2 text-xs text-[var(--muted)]">完成度 {taskProgress}% · 继续冲刺</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full lg:w-auto">
                {primaryRoadmap ? (
                  <Link to={`/roadmaps/${primaryRoadmap.id}`} className="dash-cta" title="继续你的主路线">
                    <div className="dash-cta-main">
                      <div className="text-sm font-semibold opacity-90">继续学习</div>
                      <div className="text-base font-black tracking-tight">{primaryRoadmap.title}</div>
                      <div className="mt-2 dash-progress dash-progress-on-cta">
                        <div
                          className="dash-progress-fill dash-progress-fill-cta"
                          style={{ width: `${clamp(primaryRoadmapProgress, 0, 100)}%` }}
                        />
                      </div>
                      <div className="mt-2 text-xs opacity-90">
                        进度 {primaryRoadmapProgress}% · 已完成 {primaryRoadmap.doneCount}/{primaryRoadmap.nodeCount}
                      </div>
                    </div>
                    <div className="dash-cta-side" aria-hidden>
                      →
                    </div>
                  </Link>
                ) : (
                  <div ref={ctaTriggerRef} className="relative">
                    <button type="button" className="dash-cta" onClick={() => toggleGeneratePopover("cta")}>
                    <div className="dash-cta-main">
                      <div className="text-sm font-semibold opacity-90">开始你的第一条路线</div>
                      <div className="text-base font-black tracking-tight">用 AI 生成学习路径</div>
                      <div className="mt-2 text-xs opacity-90">1 分钟创建，立刻进入关卡式学习</div>
                    </div>
                    <div className="dash-cta-side" aria-hidden>
                      +
                    </div>
                    </button>

                    <AIGenerateModal
                      anchorRef={ctaTriggerRef}
                      open={openTarget === "cta"}
                      placement="start"
                      onClose={closeGeneratePopover}
                      onGenerate={onGenerate}
                      busy={ai.isPending}
                      error={aiError}
                      initialTopic={presetTopic}
                      initialLevel={presetLevel}
                    />
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <div ref={heroTriggerRef} className="relative">
                    <button type="button" className="btn-primary" onClick={() => toggleGeneratePopover("hero")}>
                    + AI 创建路线
                    </button>

                    <AIGenerateModal
                      anchorRef={heroTriggerRef}
                      open={openTarget === "hero"}
                      placement="end"
                      onClose={closeGeneratePopover}
                      onGenerate={onGenerate}
                      busy={ai.isPending}
                      error={aiError}
                      initialTopic={presetTopic}
                      initialLevel={presetLevel}
                    />
                  </div>
                  <Link to="/guide" className="btn-ghost text-sm">
                    新手指南
                  </Link>
                  <Link to="/practice" className="btn-ghost text-sm">
                    刷题练习
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-5 dash-badges">
              <div className="dash-badges-head">
                <div className="text-sm font-bold text-[var(--text)]">徽章进度</div>
                <div className="text-xs text-[var(--muted)]">把“小目标”变成“可收集的成就”</div>
              </div>
              <div className="dash-badge-row">
                {badges.map((b) => (
                  <div
                    key={b.key}
                    className={`dash-badge ${b.earned ? "dash-badge-earned" : "dash-badge-locked"} dash-badge-${b.tone}`}
                    title={b.earned ? "已获得" : "继续学习即可解锁"}
                  >
                    <span className="dash-badge-dot" aria-hidden />
                    <span className="dash-badge-label">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text)]">今日任务</h2>
                  <p className="mt-1 text-sm text-[var(--text2)]">做完这三步，形成“开始—反馈—奖励”的闭环。</p>
                </div>
                <span className="text-xs text-[var(--muted)]">用户：{user?.name ?? "-"}</span>
              </div>

              <div className="mt-4 grid gap-3">
                {todayTasks.map((t) => (
                  <div key={t.key} className={`dash-task ${t.done ? "dash-task-done" : ""}`}>
                    <div className="dash-task-left">
                      <div className={`dash-task-check ${t.done ? "dash-task-check-done" : ""}`} aria-hidden>
                        {t.done ? "✓" : ""}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-[var(--text)]">{t.title}</div>
                          <span className="dash-task-reward">{t.reward}</span>
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--muted)] line-clamp-1">{t.desc}</div>
                      </div>
                    </div>

                    {"href" in t ? (
                      <Link className={`dash-task-cta ${t.done ? "dash-task-cta-done" : ""}`} to={t.href}>
                        {t.cta} <span aria-hidden>→</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={`dash-task-cta ${t.done ? "dash-task-cta-done" : ""}`}
                        onClick={t.action}
                        disabled={t.disabled}
                      >
                        {t.cta}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 dash-split">
                <div className="dash-split-item">
                  <div className="text-xs text-[var(--muted)]">学习路线</div>
                  <div className="mt-1 text-lg font-black text-[var(--text)]">{stats.data?.roadmapsCount ?? "-"}</div>
                </div>
                <div className="dash-split-item">
                  <div className="text-xs text-[var(--muted)]">完成节点</div>
                  <div className="mt-1 text-lg font-black text-[var(--text)]">{stats.data?.doneNodesCount ?? "-"}</div>
                </div>
                <div className="dash-split-item">
                  <div className="text-xs text-[var(--muted)]">刷题积分</div>
                  <div className="mt-1 text-lg font-black text-[var(--text)]">{mePractice.data?.practicePoints ?? "-"}</div>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text)]">每日一题</h2>
                  <p className="mt-1 text-sm text-[var(--text2)]">小而确定的挑战，更容易坚持。</p>
                </div>
                <span className="dash-chip dash-chip-sky" title="建议保持每日一题的节奏">
                  <span aria-hidden>🧠</span> Daily
                </span>
              </div>

              {daily.data?.question ? (
                <>
                  <p className="mt-3 text-base font-semibold text-[var(--text)]">{daily.data.question.title}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="dash-tag">{daily.data.question.language}</span>
                    <span className="dash-tag">{daily.data.question.difficulty}</span>
                    <span className="dash-tag">日期 {daily.data.date}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link className="btn-primary" to={`/practice/${daily.data.question.id}`}>
                      立即作答
                    </Link>
                    <Link className="btn-ghost" to="/practice">
                      打开题库
                    </Link>
                    <Link className="btn-ghost" to="/wrong-book">
                      去复习错题
                    </Link>
                  </div>
                </>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-[var(--border2)] bg-[var(--bg2)] p-4">
                  <div className="font-semibold text-[var(--text)]">今天暂无每日一题</div>
                  <div className="mt-1 text-sm text-[var(--text2)]">你可以去题库挑一题，保持连贯。</div>
                  <div className="mt-3 flex gap-2">
                    <Link className="btn-primary" to="/practice">
                      打开题库
                    </Link>
                    <Link className="btn-ghost" to="/guide">
                      看新手指引
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className={`glass rounded-2xl p-5 relative ${openTarget === "empty" ? "z-30" : "z-0"}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text)]">你的学习路线</h2>
              <span className="text-sm text-[var(--muted)]">共 {roadmaps.data?.length ?? 0} 条</span>
            </div>

            {roadmaps.isLoading ? <p className="mt-4 text-sm text-[var(--muted)]">学习路线加载中...</p> : null}
            {roadmaps.isError ? <p className="mt-4 text-sm text-red-600">学习路线加载失败。</p> : null}

            {!roadmaps.isLoading && !roadmaps.isError && (roadmaps.data?.length ?? 0) === 0 ? (
              <div ref={emptyTriggerRef} className="relative mt-4 rounded-xl border border-dashed border-[var(--border2)] bg-[var(--bg2)] p-5">
                <p className="text-sm text-[var(--text2)]">还没有学习路线，先用 AI 生成第一条路线吧。</p>
                <button type="button" className="btn-primary mt-3" onClick={() => toggleGeneratePopover("empty")}>
                  创建第一条路线
                </button>
                <AIGenerateModal
                  anchorRef={emptyTriggerRef}
                  open={openTarget === "empty"}
                  placement="start"
                  onClose={closeGeneratePopover}
                  onGenerate={onGenerate}
                  busy={ai.isPending}
                  error={aiError}
                  initialTopic={presetTopic}
                  initialLevel={presetLevel}
                />
              </div>
            ) : null}

            {!roadmaps.isLoading && !roadmaps.isError && (roadmaps.data?.length ?? 0) > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {(roadmaps.data ?? []).map((r) => {
                  const progress = percent(r.doneCount, r.nodeCount);
                  const deleting = deleteRoadmap.isPending && deleteRoadmap.variables === r.id;
                  return (
                    <Link
                      key={r.id}
                      to={`/roadmaps/${r.id}`}
                      className="dash-roadmap-card relative rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--border2)] hover:shadow-sm"
                      onClick={(event) => {
                        const target = event.target as HTMLElement | null;
                        if (target?.closest("[data-delete-roadmap]")) {
                          event.preventDefault();
                        }
                      }}
                    >
                      <h3 className="text-base font-semibold text-[var(--text)] line-clamp-1">{r.title}</h3>
                        <button
                          type="button"
                          data-delete-roadmap="true"
                          className="absolute bottom-4 right-24 text-xs font-medium text-[var(--muted)] transition hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                          disabled={deleting}
                          onClick={async (event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            if (!window.confirm(`确认删除学习路径“${r.title}”？`)) return;
                            await deleteRoadmap.mutateAsync(r.id);
                          }}
                        >
                          {deleting ? "删除中..." : "删除"}
                        </button>
                      <p className="mt-1 line-clamp-2 text-sm text-[var(--text2)]">{r.description ?? "暂无描述"}</p>

                      <div className="mt-3 flex items-center justify-between text-sm">
                        <span className="text-[var(--muted)]">已完成 {r.doneCount}/{r.nodeCount}</span>
                        <span className="font-semibold text-[var(--text)]">{progress}%</span>
                      </div>

                      <div className="mt-2 dash-progress">
                        <div className="dash-progress-fill dash-progress-fill-leaf" style={{ width: `${clamp(progress, 0, 100)}%` }} />
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs text-[var(--muted)]">创建于 {new Date(r.createdAt).toLocaleDateString()}</span>
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
                          进入 <span aria-hidden>→</span>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
