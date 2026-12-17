import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import RoadmapJourney from "../components/RoadmapJourney";
import { useRoadmap, useUpdateNodeStatus } from "../hooks/useRoadmap";

const STATUS_COPY = {
  pending: { label: "待开始", blurb: "还没启动，适合先做背景准备和资料收集。" },
  in_progress: { label: "进行中", blurb: "这是你当前最值得持续投入的重点节点。" },
  done: { label: "已完成", blurb: "这一段已经点亮，可以继续推进下一站。" }
} as const;

function countByStatus(nodes: Array<{ status: string }>, target: string) {
  return nodes.filter((node) => node.status === target).length;
}

function statusLabel(status: string) {
  return STATUS_COPY[status as keyof typeof STATUS_COPY]?.label ?? "待开始";
}

export default function RoadmapDetail() {
  const { id = "" } = useParams();
  const { data, isLoading, error } = useRoadmap(id);
  const update = useUpdateNodeStatus();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(() => data?.nodes.find((node) => node.id === selectedId) ?? null, [data, selectedId]);

  useEffect(() => {
    if (!data?.nodes.length) {
      setSelectedId(null);
      return;
    }

    if (!selectedId || !data.nodes.some((node) => node.id === selectedId)) {
      const firstUndone = data.nodes.find((node) => node.status !== "done");
      setSelectedId((firstUndone ?? data.nodes[0])!.id);
    }
  }, [data, selectedId]);

  const done = useMemo(() => (data ? countByStatus(data.nodes, "done") : 0), [data]);
  const inProgress = useMemo(() => (data ? countByStatus(data.nodes, "in_progress") : 0), [data]);
  const pending = useMemo(() => (data ? countByStatus(data.nodes, "pending") : 0), [data]);
  const total = data?.nodes.length ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const totalResources = useMemo(
    () => (data ? data.nodes.reduce((sum, node) => sum + node.resources.length, 0) : 0),
    [data]
  );

  const totalEstimatedDays = useMemo(
    () => (data ? data.nodes.reduce((sum, node) => sum + (node.estimatedDays ?? 0), 0) : 0),
    [data]
  );

  const selectedIndex = useMemo(
    () => (selected ? (data?.nodes.findIndex((node) => node.id === selected.id) ?? -1) + 1 : null),
    [data, selected]
  );

  const focusNode = useMemo(
    () => selected ?? data?.nodes.find((node) => node.status !== "done") ?? data?.nodes[0] ?? null,
    [data, selected]
  );

  const resourceBreakdown = useMemo(() => {
    const counts = { article: 0, video: 0, book: 0 };

    if (!data) return counts;

    data.nodes.forEach((node) => {
      node.resources.forEach((resource) => {
        if (resource.type === "video") counts.video += 1;
        else if (resource.type === "book") counts.book += 1;
        else counts.article += 1;
      });
    });

    return counts;
  }, [data]);

  const progressCircle = useMemo(() => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;
    return { radius, circumference, offset };
  }, [pct]);

  return (
    <div className="min-h-full roadmap-bg roadmap-detail-page">
      <Navbar />

      <div className="px-6 pb-10 pt-4">
        <div className="mx-auto max-w-[1680px] space-y-6">
          <section className="roadmap-card roadmap-hero">
            <div className="roadmap-hero-grid">
              <div className="roadmap-hero-main">
                <div className="flex flex-wrap items-center gap-3">
                  <Link to="/dashboard" className="roadmap-back-btn">
                    返回仪表盘
                  </Link>
                  <span className="roadmap-hero-kicker">AI Generated Path</span>
                </div>

                <h1 className="roadmap-hero-title">{data?.title ?? "学习路线图"}</h1>
                <p className="roadmap-hero-desc">
                  {data?.description ?? "把零散资料整理成一条有节奏、有重点、能持续推进的学习路径。"}
                </p>

                <div className="roadmap-hero-highlight">
                  <div className="roadmap-hero-highlight__label">当前推荐焦点</div>
                  <div className="roadmap-hero-highlight__title">{focusNode?.label ?? "等待路线加载"}</div>
                  <p className="roadmap-hero-highlight__desc">
                    {focusNode?.description ??
                      (focusNode
                        ? STATUS_COPY[focusNode.status as keyof typeof STATUS_COPY]?.blurb ?? "从这里开始推进，阅读顺序会更自然。"
                        : "加载完成后会自动锁定一个优先节点，帮助你快速进入状态。")}
                  </p>
                </div>
              </div>

              <div className="roadmap-hero-stats">
                <div className="roadmap-hero-stat">
                  <div className="roadmap-hero-stat__kicker">完成率</div>
                  <div className="roadmap-hero-stat__value">{pct}%</div>
                  <div className="roadmap-hero-stat__note">
                    已点亮 {done}/{total} 个阶段
                  </div>
                </div>

                <div className="roadmap-hero-stat">
                  <div className="roadmap-hero-stat__kicker">总资源数</div>
                  <div className="roadmap-hero-stat__value">{totalResources}</div>
                  <div className="roadmap-hero-stat__note">配套视频 / 文章 / 书籍入口</div>
                </div>

                <div className="roadmap-hero-stat">
                  <div className="roadmap-hero-stat__kicker">预计周期</div>
                  <div className="roadmap-hero-stat__value">{totalEstimatedDays || "--"}</div>
                  <div className="roadmap-hero-stat__note">
                    {totalEstimatedDays ? `大约 ${totalEstimatedDays} 天完成一轮` : "按你的节奏自定义推进"}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.3fr)_360px]">
            <div className="space-y-4">
              {isLoading ? <div className="roadmap-card roadmap-state-card">路线图加载中...</div> : null}
              {error ? <div className="roadmap-card roadmap-state-card">路线图加载失败，请稍后再试。</div> : null}

              {data ? (
                <section className="roadmap-card roadmap-stage-shell">
                  <div className="roadmap-stage-shell__header">
                    <div>
                      <div className="roadmap-stage-shell__kicker">Structured Journey</div>
                      <div className="roadmap-stage-shell__title">阶段路线</div>
                      <div className="roadmap-stage-shell__desc">
                        按学习顺序直接阅读和展开，每个阶段都能就地查看资源与切换状态，不再需要拖动画布。
                      </div>
                    </div>

                    <div className="roadmap-stage-shell__legend">
                      <span className="roadmap-stage-shell__chip roadmap-stage-shell__chip--pending">待开始</span>
                      <span className="roadmap-stage-shell__chip roadmap-stage-shell__chip--active">推进中</span>
                      <span className="roadmap-stage-shell__chip roadmap-stage-shell__chip--done">已完成</span>
                    </div>
                  </div>

                  <RoadmapJourney
                    nodes={data.nodes}
                    selectedNodeId={selectedId}
                    busy={update.isPending}
                    onSelectNodeId={setSelectedId}
                    onUpdateStatus={update.mutateAsync}
                  />
                </section>
              ) : null}
            </div>

            <aside className="roadmap-side-stack">
              <section className="roadmap-card roadmap-side-card">
                <div className="roadmap-side-card__head">
                  <div>
                    <div className="roadmap-side-card__eyebrow">Mission Status</div>
                    <div className="roadmap-side-card__title">进度总览</div>
                  </div>
                  <div className="roadmap-side-card__mono">
                    {done}/{total}
                  </div>
                </div>

                <div className="roadmap-progress-ring">
                  <svg width="176" height="176" viewBox="0 0 176 176">
                    <defs>
                      <linearGradient id="roadmapProgressGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#2563eb" />
                        <stop offset="55%" stopColor="#4f46e5" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                    </defs>

                    <circle cx="88" cy="88" r={progressCircle.radius} stroke="rgba(201, 213, 235, 0.72)" strokeWidth="12" fill="none" />
                    <circle
                      cx="88"
                      cy="88"
                      r={progressCircle.radius}
                      stroke="url(#roadmapProgressGrad)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={progressCircle.circumference}
                      strokeDashoffset={progressCircle.offset}
                      transform="rotate(-90 88 88)"
                    />
                  </svg>

                  <div className="roadmap-progress-ring__center">
                    <strong>{pct}%</strong>
                    <span>已点亮</span>
                  </div>
                </div>

                <div className="roadmap-progress-breakdown">
                  <div className="roadmap-progress-breakdown__item">
                    <span>待开始</span>
                    <strong>{pending}</strong>
                  </div>
                  <div className="roadmap-progress-breakdown__item">
                    <span>进行中</span>
                    <strong>{inProgress}</strong>
                  </div>
                  <div className="roadmap-progress-breakdown__item">
                    <span>已完成</span>
                    <strong>{done}</strong>
                  </div>
                </div>
              </section>

              <section className="roadmap-card roadmap-side-card roadmap-focus-panel">
                <div className="roadmap-side-card__head">
                  <div>
                    <div className="roadmap-side-card__eyebrow">Current Focus</div>
                    <div className="roadmap-side-card__title">当前聚焦</div>
                  </div>
                  {selected ? <div className="roadmap-side-card__mono">#{String(selectedIndex ?? 0).padStart(2, "0")}</div> : null}
                </div>

                <div className="roadmap-focus-title">{focusNode?.label ?? "等待路线加载"}</div>
                <div className="roadmap-focus-desc">
                  {focusNode?.description ??
                    (focusNode ? STATUS_COPY[focusNode.status as keyof typeof STATUS_COPY]?.blurb ?? "建议先把当前阶段做完。" : "加载后会展示推荐阶段。")}
                </div>

                <div className="roadmap-focus-meta">
                  <span className="roadmap-meta-chip roadmap-meta-chip--status">{statusLabel(focusNode?.status ?? "pending")}</span>
                  <span className="roadmap-meta-chip">
                    {typeof focusNode?.estimatedDays === "number" ? `${focusNode.estimatedDays} 天` : "弹性节奏"}
                  </span>
                  <span className="roadmap-meta-chip">{focusNode?.resources.length ?? 0} 个资源</span>
                </div>

                <div className="roadmap-focus-panel__note">现在主内容区就是顺序阅读流，点任意阶段即可展开详情，不再需要缩放和拖拽。</div>
              </section>

              <section className="roadmap-card roadmap-side-card">
                <div className="roadmap-side-card__head">
                  <div>
                    <div className="roadmap-side-card__eyebrow">Route Summary</div>
                    <div className="roadmap-side-card__title">路线结构</div>
                  </div>
                  <div className="roadmap-side-card__mono">{total} stages</div>
                </div>

                <div className="roadmap-side-metrics">
                  <div className="roadmap-side-metrics__item">
                    <span>总阶段</span>
                    <strong>{total}</strong>
                  </div>
                  <div className="roadmap-side-metrics__item">
                    <span>总资源</span>
                    <strong>{totalResources}</strong>
                  </div>
                  <div className="roadmap-side-metrics__item">
                    <span>预计周期</span>
                    <strong>{totalEstimatedDays || "--"}</strong>
                  </div>
                </div>

                <div className="roadmap-insight-list">
                  <div className="roadmap-insight-item">
                    <span>文章</span>
                    <strong>{resourceBreakdown.article}</strong>
                  </div>
                  <div className="roadmap-insight-item">
                    <span>视频</span>
                    <strong>{resourceBreakdown.video}</strong>
                  </div>
                  <div className="roadmap-insight-item">
                    <span>书籍</span>
                    <strong>{resourceBreakdown.book}</strong>
                  </div>
                </div>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
