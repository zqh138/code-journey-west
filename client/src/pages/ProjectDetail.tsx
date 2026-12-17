import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import Navbar from "../components/Navbar";
import ProjectPreviewMock from "../components/ProjectPreviewMock";
import ProjectRadarChart from "../components/ProjectRadarChart";
import { useProjectDetail, useUpdateProjectStatus, useUpdateProjectSteps, type ProjectRich } from "../hooks/useProjects";

function pct(done: number, total: number) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

const DEFAULT_PROJECT_RICH: ProjectRich = {
  previewVariant: "default",
  radar: { tech: 3, volume: 3, breadth: 3, practicality: 3, fun: 3 },
  techStackDetail: "",
  structureDiagram: "",
  codeSnippets: [],
  completionShowcase: "",
  badge: { name: "项目实战", short: "PRJ", emoji: "🏗️" }
};

export default function ProjectDetail() {
  const { id = "" } = useParams();
  const q = useProjectDetail(id);
  const upStatus = useUpdateProjectStatus(id);
  const upSteps = useUpdateProjectSteps(id);

  const steps = q.data?.steps ?? [];
  const completed = q.data?.completedSteps ?? [];
  const progress = useMemo(() => pct(completed.length, steps.length), [completed.length, steps.length]);
  const rich = q.data?.rich ?? DEFAULT_PROJECT_RICH;

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10">
        <div className="mb-4">
          <Link to="/projects" className="text-sm text-white/70 hover:text-white">
            ← 返回项目库
          </Link>
        </div>

        {q.isLoading ? <div className="glass rounded-2xl p-5">加载项目中...</div> : null}
        {q.isError ? <div className="glass rounded-2xl p-5 text-red-200">项目加载失败</div> : null}

        {q.data ? (
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 space-y-4 lg:col-span-8">
              <div className="glass rounded-2xl p-5">
                <div className="text-6xl">{q.data.coverEmoji}</div>
                <h1 className="mt-3 text-3xl font-black">{q.data.title}</h1>
                <p className="mt-2 leading-7 text-white/75">{q.data.description}</p>

                <div className="mt-4 grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="text-white/50">目标</div>
                    <div className="mt-1">完成一个可上线、可展示的真实项目。</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="text-white/50">学到什么</div>
                    <div className="mt-1">工程结构、调试排错、性能优化和部署能力。</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <div className="text-white/50">前置知识</div>
                    <div className="mt-1">基础语法、HTTP、Git、命令行。</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="glass flex min-h-[220px] items-center justify-center rounded-2xl p-5">
                  <ProjectPreviewMock variant={rich.previewVariant} />
                </div>
                <div className="glass flex min-h-[220px] items-center justify-center rounded-2xl p-5">
                  <ProjectRadarChart radar={rich.radar} />
                </div>
              </div>

              {rich.techStackDetail ? (
                <div className="glass rounded-2xl p-5">
                  <div className="text-xl font-bold">技术栈详细说明</div>
                  <div className="forum-markdown mt-3 text-sm">
                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{rich.techStackDetail}</ReactMarkdown>
                  </div>
                </div>
              ) : null}

              {rich.structureDiagram ? (
                <div className="glass rounded-2xl p-5">
                  <div className="text-xl font-bold">项目代码结构</div>
                  <pre className="mt-3 overflow-x-auto whitespace-pre rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4 font-mono text-xs leading-relaxed text-[var(--text2)]">
                    {rich.structureDiagram}
                  </pre>
                </div>
              ) : null}

              {rich.codeSnippets?.length ? (
                <div className="glass rounded-2xl p-5">
                  <div className="text-xl font-bold">核心代码片段</div>
                  <div className="mt-3 space-y-4">
                    {rich.codeSnippets.map((s) => (
                      <div key={s.title} className="overflow-hidden rounded-xl border border-white/10">
                        <div className="border-b border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-xs text-white/55">
                          {s.title} · {s.lang}
                        </div>
                        <pre className="whitespace-pre-wrap bg-black/30 p-3 font-mono text-[13px] text-emerald-100/90">{s.code}</pre>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {rich.completionShowcase ? (
                <div className="glass rounded-2xl p-5">
                  <div className="text-xl font-bold">完成后的成果展示</div>
                  <div className="forum-markdown mt-3 text-sm">
                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{rich.completionShowcase}</ReactMarkdown>
                  </div>
                </div>
              ) : null}

              <div
                className={[
                  "glass rounded-2xl border p-5",
                  q.data.status === "done" || progress >= 100 ? "border-amber-400/40 bg-amber-500/[0.08]" : "border-white/10"
                ].join(" ")}
              >
                <div className="text-xl font-bold">技能认证徽章</div>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <div className="text-5xl">{rich.badge.emoji}</div>
                  <div>
                    <div className="text-lg font-bold text-white">{rich.badge.name}</div>
                    <div className="mt-1 font-mono text-sm text-white/60">{rich.badge.short}</div>
                    {q.data.status === "done" || progress >= 100 ? (
                      <div className="mt-2 text-sm font-semibold text-amber-200">已获得认证：项目已完成或步骤已全部勾选。</div>
                    ) : (
                      <div className="mt-2 text-sm text-white/55">完成全部步骤或标记“已完成”即可解锁展示状态。</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="text-xl font-bold">步骤列表</div>
                <div className="mt-3 space-y-3">
                  {steps.map((s, i) => {
                    const checked = completed.includes(i);
                    return (
                      <div
                        key={`${s.title}-${i}`}
                        className={[
                          "rounded-xl border p-3 transition",
                          checked ? "border-emerald-400/35 bg-emerald-500/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]"
                        ].join(" ")}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={async (e) => {
                              const set = new Set(completed);
                              if (e.target.checked) set.add(i);
                              else set.delete(i);
                              await upSteps.mutateAsync(Array.from(set));
                            }}
                            className="mt-1"
                          />
                          <div className="min-w-0 flex-1">
                            <Link to={`/projects/${id}/steps/${i + 1}`} className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="font-semibold">
                                    {i + 1}. {s.title}
                                  </div>
                                  <div className="mt-1 text-sm text-white/75">{s.detail}</div>
                                  {s.tip ? <div className="mt-1 text-xs text-brand-200/90">提示：{s.tip}</div> : null}
                                </div>
                                <span className="whitespace-nowrap text-xs font-semibold text-[var(--accent)]">查看详细讲解 →</span>
                              </div>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="col-span-12 space-y-4 lg:col-span-4">
              <div className="glass rounded-2xl p-5">
                <div className="text-sm text-white/60">我的进度</div>
                <div className="mt-3 flex items-center justify-center">
                  <svg width="150" height="150" viewBox="0 0 120 120">
                    <defs>
                      <linearGradient id="pjGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#a78bfa" />
                      </linearGradient>
                    </defs>
                    <circle cx="60" cy="60" r="46" stroke="var(--border)" strokeWidth="10" fill="none" />
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      stroke="url(#pjGrad)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={(1 - progress / 100) * 2 * Math.PI * 46}
                      transform="rotate(-90 60 60)"
                    />
                    <text x="60" y="58" textAnchor="middle" className="fill-[var(--text)] text-2xl font-bold">
                      {progress}%
                    </text>
                    <text x="60" y="76" textAnchor="middle" className="fill-[var(--muted)] text-[10px]">
                      已完成
                    </text>
                  </svg>
                </div>
                <div className="mt-2 text-center text-sm text-white/65">
                  {completed.length} / {steps.length} 步
                </div>
              </div>

              <div className="glass rounded-2xl p-5">
                <div className="text-sm text-white/60">状态</div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { v: "not_started", label: "未开始" },
                    { v: "in_progress", label: "进行中" },
                    { v: "done", label: "已完成" }
                  ].map((x) => (
                    <button
                      key={x.v}
                      className={q.data?.status === x.v ? "btn-primary" : "btn-ghost"}
                      onClick={() => upStatus.mutate(x.v as "not_started" | "in_progress" | "done")}
                    >
                      {x.label}
                    </button>
                  ))}
                </div>
              </div>

              {q.data.githubUrl || q.data.previewUrl ? (
                <div className="glass space-y-2 rounded-2xl p-5">
                  {q.data.githubUrl ? (
                    <a className="btn-ghost w-full" href={q.data.githubUrl} target="_blank" rel="noreferrer">
                      GitHub 仓库
                    </a>
                  ) : null}
                  {q.data.previewUrl ? (
                    <a className="btn-ghost w-full" href={q.data.previewUrl} target="_blank" rel="noreferrer">
                      在线预览
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
