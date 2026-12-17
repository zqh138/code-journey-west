import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  type CareerDetailMeta,
  useCareer,
  useGenerateCareerRoadmap,
} from "../hooks/useCareerCompetition";

function SalaryGrowthChart({ curve }: { curve: NonNullable<CareerDetailMeta["salaryCurve"]> }) {
  const mids = curve.map((c) => (c.lowK + c.highK) / 2);
  const maxK = Math.max(...curve.map((c) => c.highK), 1);
  const w = 280;
  const h = 110;
  const pad = 24;
  const pts = mids
    .map((m, i) => {
      const x = pad + (i * (w - pad * 2)) / Math.max(mids.length - 1, 1);
      const y = h - pad - (m / maxK) * (h - pad * 2);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-3">
      <div className="text-xs text-white/50 mb-2">月薪区间中位数连线（示意，实际因城市/公司浮动）</div>
      <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
        <defs>
          <linearGradient id="salaryGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        <polyline fill="none" stroke="url(#salaryGrad)" strokeWidth="2.5" points={pts} />
        {mids.map((m, i) => {
          const x = pad + (i * (w - pad * 2)) / Math.max(mids.length - 1, 1);
          const y = h - pad - (m / maxK) * (h - pad * 2);
          return <circle key={i} cx={x} cy={y} r="5" fill="#fbbf24" stroke="#1f2937" strokeWidth="1.5" />;
        })}
      </svg>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 text-[11px] text-white/65">
        {curve.map((c, i) => (
          <div key={i} className="rounded-lg bg-white/5 px-2 py-1.5 border border-white/10">
            <div className="text-emerald-200/90 font-semibold truncate">{c.level}</div>
            <div className="font-mono text-white/80">{c.rangeLabel}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CareerPathMap({ path }: { path: NonNullable<CareerDetailMeta["careerPath"]> }) {
  return (
    <div className="rounded-xl border border-violet-400/20 bg-violet-500/5 p-4">
      <div className="text-sm font-semibold text-violet-100 mb-3">🗺️ 职业发展路径（示意）</div>
      <div className="flex flex-wrap items-stretch gap-2">
        {path.map((p, i) => (
          <div key={p.stage} className="flex items-center gap-2 flex-1 min-w-[140px]">
            <div className="flex-1 rounded-xl border border-white/12 bg-black/25 p-3">
              <div className="text-xs text-violet-200 font-bold">{p.stage}</div>
              <div className="text-xs text-white/70 mt-1 leading-relaxed">{p.summary}</div>
            </div>
            {i < path.length - 1 ? <span className="text-white/40 hidden sm:inline">→</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function CompanyTierBadge({ tier }: { tier: "big" | "mid" | "sme" }) {
  if (tier === "big") return <span className="text-[10px] text-amber-200/90 border border-amber-400/30 rounded px-1">大厂</span>;
  if (tier === "mid") return <span className="text-[10px] text-violet-200/90 border border-violet-400/30 rounded px-1">中厂</span>;
  return <span className="text-[10px] text-slate-200/90 border border-slate-400/25 rounded px-1">中小厂</span>;
}

function CareerDeepSections({ meta, title }: { meta: CareerDetailMeta | null | undefined; title: string }) {
  if (!meta?.salaryCurve?.length) return <div className="text-sm text-white/50">暂无扩展详情（服务端需写入 detailMeta）。</div>;
  return (
    <div className="space-y-4 max-h-[52vh] overflow-y-auto pr-1">
      <div>
        <div className="text-sm font-semibold text-white/90 mb-2">📈 薪资增长曲线（初级 → 中级 → 高级 → 专家）</div>
        <SalaryGrowthChart curve={meta.salaryCurve} />
      </div>
      {meta.careerPath?.length ? <CareerPathMap path={meta.careerPath} /> : null}
      {meta.companies?.length ? (
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <div className="text-sm font-semibold text-white/90 mb-2">🏢 典型招聘公司</div>
          <div className="flex flex-wrap gap-2">
            {meta.companies.map((c) => (
              <span
                key={c.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-xs text-white/85"
              >
                {c.name}
                <CompanyTierBadge tier={c.tier} />
              </span>
            ))}
          </div>
          <p className="text-[11px] text-white/45 mt-2">含 BAT 系、互联网中厂及垂直行业公司；具体以当年招聘为准。</p>
        </div>
      ) : null}
      {meta.jdBullets?.length ? (
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-4">
          <div className="text-sm font-semibold text-emerald-100 mb-2">📝 真实 JD 要求分析（综合主流招聘网站归纳）</div>
          <ul className="list-disc pl-4 space-y-1.5 text-xs text-white/75 leading-relaxed">
            {meta.jdBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {meta.dayInLife ? (
        <div className="rounded-xl border border-sky-400/20 bg-sky-500/5 p-4">
          <div className="text-sm font-semibold text-sky-100 mb-2">👤 「{title}」典型的一天</div>
          <p className="text-xs text-white/80 leading-relaxed">{meta.dayInLife}</p>
        </div>
      ) : null}
      {meta.faq?.length ? (
        <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
          <div className="text-sm font-semibold text-amber-100 mb-2">❓ 新人 FAQ</div>
          <dl className="space-y-2 text-xs">
            {meta.faq.map((f, i) => (
              <div key={i} className="border-b border-white/10 pb-2 last:border-0">
                <dt className="font-semibold text-white/90">{f.q}</dt>
                <dd className="text-white/70 mt-1 leading-relaxed">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      {meta.similarCareer ? (
        <div className="rounded-xl border border-fuchsia-400/25 bg-fuchsia-500/10 p-4">
          <div className="text-sm font-semibold text-fuchsia-100 mb-2">
            🆚 相似职业对比：{title} vs {meta.similarCareer.otherTitle}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg bg-black/20 p-3 border border-white/10">
              <div className="text-fuchsia-200 font-semibold mb-1">{title}</div>
              <p className="text-white/75 leading-relaxed">{meta.similarCareer.thisOneLiner}</p>
            </div>
            <div className="rounded-lg bg-black/20 p-3 border border-white/10">
              <div className="text-fuchsia-200 font-semibold mb-1">{meta.similarCareer.otherTitle}</div>
              <p className="text-white/75 leading-relaxed">{meta.similarCareer.otherOneLiner}</p>
            </div>
          </div>
          <ul className="mt-2 list-disc pl-4 space-y-1 text-xs text-white/70">
            {meta.similarCareer.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export default function CareerDetail() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const q = useCareer(id ?? "");
  const gen = useGenerateCareerRoadmap(id ?? "");

  const c = q.data;

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/career" className="btn-ghost text-sm">← 返回职业列表</Link>
        </div>

        <div className="glass rounded-2xl p-5 grid grid-cols-12 gap-4">
          {q.isError ? (
            <div className="col-span-12 text-sm text-rose-300/90 py-6">职业详情加载失败，请稍后重试。</div>
          ) : q.isLoading || !c ? (
            <div className="col-span-12 text-sm text-white/50 py-6">加载中…</div>
          ) : (
            <>
              <div className="col-span-12 lg:col-span-8 space-y-3">
                <div className="text-2xl font-bold">{c.title}</div>
                <div className="text-white/75 leading-7">{c.description}</div>
                <CareerDeepSections meta={c.detailMeta} title={c.title} />

                <div>
                  <div className="text-sm text-white/60">核心技能</div>
                  <div className="mt-2 space-y-2">
                    {c.skills.map((s, i) => {
                      const v = 55 + ((i * 11) % 35);
                      return (
                        <div key={s}>
                          <div className="flex justify-between text-sm">
                            <span>{s}</span>
                            <span className="font-mono text-white/55">{v}%</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full mt-1">
                            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-400" style={{ width: `${v}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-sm text-white/60">主要使用语言</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {c.languages.map((l) => (
                      <span key={l} className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-xs font-mono">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-4 space-y-3">
                <div className="glass rounded-xl p-3">
                  <div className="text-xs text-white/50">平均薪资（岗位描述）</div>
                  <div className="text-2xl font-bold text-emerald-300 font-mono mt-1">{c.avgSalary}</div>
                </div>

                <div className="glass rounded-xl p-3">
                  <div className="text-xs text-white/50 mb-2">市场需求趋势（示意）</div>
                  <svg width="100%" height="80" viewBox="0 0 260 80">
                    <polyline fill="none" stroke="url(#trendCareer)" strokeWidth="3" points="0,65 60,50 120,42 180,28 240,16" />
                    <defs>
                      <linearGradient id="trendCareer" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#60a5fa" />
                        <stop offset="100%" stopColor="#a78bfa" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                <Link to="/competition" className="btn-ghost w-full">
                  推荐相关竞赛
                </Link>

                <button
                  className="btn-primary w-full"
                  disabled={gen.isPending || !id}
                  onClick={async () => {
                    const res = await gen.mutateAsync();
                    nav(`/roadmaps/${res.id}`);
                  }}
                >
                  {gen.isPending ? "AI 规划中..." : "AI为我规划学习路径"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

