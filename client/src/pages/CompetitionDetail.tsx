import { useNavigate, useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useGenerateCompetitionRoadmap, useCompetition, type CompetitionDetailMeta } from "../hooks/useCareerCompetition";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

function DetailSections({ meta, fallback }: { meta: CompetitionDetailMeta | null | undefined; fallback: { frequency: string; tips: string; officialUrl: string } }) {
  const timeline =
    meta?.timeline?.length ?
      meta.timeline
    : [
        { phase: "报名阶段", timeNote: `请查阅官网与「${fallback.frequency}」相关通知，按时完成报名与材料提交。` },
        { phase: "初赛", timeNote: "初赛形式以当年章程为准（线上机试、作品初评等）。" },
        { phase: "复赛", timeNote: "晋级后参加复赛或分区赛，完善作品与答辩材料。" },
        { phase: "决赛", timeNote: "总决赛或国赛终审，角逐最高奖项。" }
      ];
  const steps =
    meta?.processSteps?.length ?
      meta.processSteps
    : [
        "阅读官方章程与评分标准，确认赛道与资格。",
        "完成报名与组队，准备开发/训练环境。",
        "按赛题完成初赛交付物并提交。",
        "根据评审意见迭代优化。",
        "准备答辩或终榜提交。",
        "关注公示与证书领取。"
      ];
  const wins =
    meta?.winningProjects?.length ?
      meta.winningProjects
    : ["金奖作品通常具备清晰问题定义、可验证指标与完整工程文档。", "团队分工明确、代码与演示高度一致的作品更易获得高分。", "结合产业或社会价值的选题在评审中更具说服力。"];
  const tips = meta?.alumniTips?.length ? meta.alumniTips : [fallback.tips, "合理分配刷题/写代码与写文档的时间。", "赛前保证睡眠与机器环境稳定，避免临场环境问题。"];
  const books =
    meta?.books?.length ?
      meta.books
    : [
        { title: "刻意练习", author: "安德斯·艾利克森", note: "科学设定训练目标与反馈节奏。" },
        { title: "高效能人士的七个习惯", author: "史蒂芬·柯维", note: "团队协作与要事第一。" },
        { title: "深入理解计算机系统", author: "Randal E. Bryant", note: "夯实系统与性能直觉。" }
      ];
  const links =
    meta?.extraLinks?.length ?
      meta.extraLinks
    : [
        { title: "官方网站", url: fallback.officialUrl },
        { title: "MDN 文档", url: "https://developer.mozilla.org/zh-CN/" }
      ];

  return (
    <div className="space-y-4">
      <div className="glass rounded-2xl p-5">
        <div className="text-lg font-bold text-white/90 mb-4">📅 时间轴：报名 → 初赛 → 复赛 → 决赛</div>
        <ol className="space-y-3">
          {timeline.map((t, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-200 text-sm font-bold">{i + 1}</span>
              <div>
                <div className="font-semibold text-white">{t.phase}</div>
                <div className="text-sm text-white/70 leading-6 mt-1">{t.timeNote}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="text-lg font-bold text-white/90 mb-3">📋 参赛流程详解（6 步）</div>
        <ol className="list-decimal pl-5 space-y-2 text-white/80 text-sm leading-7">
          {steps.slice(0, 6).map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="text-lg font-bold text-white/90 mb-3">🏅 历年获奖作品展示（节选）</div>
        <ul className="space-y-3">
          {wins.slice(0, 3).map((w, i) => (
            <li key={i} className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white/80 leading-7">
              <span className="text-amber-200/90 font-semibold mr-2">作品 {i + 1}</span>
              {w}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-violet-400/25 bg-violet-500/10 p-5">
        <div className="text-lg font-bold text-violet-100 mb-3">💬 备赛经验分享（往届参赛者）</div>
        <ul className="space-y-2 text-sm text-white/80 leading-7">
          {tips.slice(0, 3).map((t, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-violet-300 shrink-0">{i + 1}.</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="text-lg font-bold text-white/90 mb-3">📚 推荐备赛书单（3 本）</div>
        <ul className="space-y-3">
          {books.slice(0, 3).map((b, i) => (
            <li key={i} className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3">
              <div className="font-semibold text-emerald-100">
                《{b.title}》{b.author ? <span className="text-white/60 font-normal text-sm"> — {b.author}</span> : null}
              </div>
              {b.note ? <div className="text-sm text-white/70 mt-1 leading-6">{b.note}</div> : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="glass rounded-2xl p-5">
        <div className="text-lg font-bold text-white/90 mb-3">🔗 相关资源链接</div>
        <ul className="flex flex-wrap gap-2">
          {links.map((l, i) => (
            <li key={i}>
              <a href={l.url} target="_blank" rel="noreferrer" className="btn-ghost inline-flex text-sm">
                {l.title} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function CompetitionDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const q = useCompetition(id);
  const gen = useGenerateCompetitionRoadmap(id);
  const [preview, setPreview] = useState<{ id: string; title: string; labels: string[] } | null>(null);
  const c = q.data;

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        {!c ? (
          <div className="glass rounded-2xl p-6 text-white/60">加载中...</div>
        ) : (
          <>
            <div className="glass rounded-2xl p-6">
              <div className="text-3xl font-black">{c.name}</div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/70">
                <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-1">⭐ {c.goldValue}</span>
                <span>{c.organizer}</span>
                <a href={c.officialUrl} target="_blank" rel="noreferrer" className="underline text-brand-300">
                  官网链接
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">📅 举办时间</div><div className="mt-1">{c.frequency}</div></div>
              <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">👥 参赛要求</div><div className="mt-1">{c.requirements}</div></div>
              <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">🏅 奖项设置</div><div className="mt-1">{c.awards}</div></div>
              <div className="glass rounded-xl p-4"><div className="text-xs text-white/50">📊 含金量排名</div><div className="mt-1">第 {c.rank ?? "-"} 名</div></div>
            </div>

            <div className="glass rounded-2xl p-5">
              <div className="text-sm uppercase tracking-[0.2em] text-white/50">详细介绍</div>
              <div className="mt-2 text-white/80 leading-7 forum-markdown">
                <ReactMarkdown>{c.description}</ReactMarkdown>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
              <div className="font-semibold text-emerald-200">备赛建议</div>
              <div className="mt-2 text-white/80">{c.tips}</div>
            </div>

            <DetailSections
              meta={c.detailMeta}
              fallback={{ frequency: c.frequency, tips: c.tips, officialUrl: c.officialUrl }}
            />

            <div className="glass rounded-2xl p-5 space-y-3">
              <button
                className="btn-primary"
                disabled={gen.isPending}
                onClick={async () => {
                  const res = await gen.mutateAsync();
                  setPreview({ id: res.id, title: res.title, labels: (res.nodes ?? []).map((x) => x.label).slice(0, 4) });
                }}
              >
                {gen.isPending ? "AI 规划中..." : "AI生成备赛路径"}
              </button>
              {preview ? (
                <div className="rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-3">
                  <div className="text-emerald-200">✅ 路径已生成：{preview.title}</div>
                  <div className="text-sm text-white/75 mt-1">{preview.labels.join(" / ")} ...</div>
                  <button className="btn-ghost mt-2" onClick={() => nav(`/roadmaps/${preview.id}`)}>
                    查看完整路径
                  </button>
                </div>
              ) : null}
              <Link className="btn-ghost inline-flex" to={`/competition/${id}/questions`}>
                进入题库练习 →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

