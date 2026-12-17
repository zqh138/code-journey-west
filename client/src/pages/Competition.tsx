import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useMemo, useState } from "react";
import { useCompetitions } from "../hooks/useCareerCompetition";
import { getPrimaryLanguage, toCompetitionCategory } from "../lib/language";

const tabs = [
  ["all", "全部"],
  ["algorithm", "算法类"],
  ["ai", "AI类"],
  ["security", "安全类"],
  ["innovation", "创新类"],
  ["web", "Web类"],
  ["design", "设计类"],
  ["embedded", "嵌入式"]
] as const;

function barCls(v: number) {
  if (v >= 90) return "from-yellow-400 via-amber-500 to-yellow-500";
  if (v >= 80) return "from-yellow-500 via-amber-500 to-orange-500";
  return "from-amber-400 via-orange-500 to-amber-600";
}

export default function Competition() {
  const [cat, setCat] = useState<string>(() => {
    const pl = getPrimaryLanguage();
    return pl ? toCompetitionCategory(pl) : "all";
  });
  const q = useCompetitions(cat);
  const list = useMemo(() => q.data ?? [], [q.data]);

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        <div className="glass rounded-2xl p-5">
          <div className="text-3xl font-black">🏆 大学生计算机竞赛中心</div>
          <div className="text-white/70 mt-1">按含金量排名，找到最适合你的竞赛</div>
          <div className="mt-4 flex flex-wrap gap-2">
            {tabs.map(([v, t]) => (
              <button key={v} className={cat === v ? "btn-primary" : "btn-ghost"} onClick={() => setCat(v)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {list.map((c, idx) => (
            <div
              key={c.id}
              className={[
                "glass rounded-2xl p-4",
                idx === 0
                  ? "border-amber-300/45 shadow-[0_0_40px_rgba(250,204,21,0.2)]"
                  : idx === 1
                  ? "border-slate-300/35"
                  : idx === 2
                  ? "border-orange-400/35"
                  : ""
              ].join(" ")}
            >
              <div className="grid grid-cols-12 gap-3 items-center">
                <div className="col-span-12 md:col-span-1 text-center">
                  <div className="text-2xl font-black">{idx + 1}</div>
                </div>
                <div className="col-span-12 md:col-span-7">
                  <div className="flex items-center gap-2">
                    <div className="text-xl font-bold">{c.name}</div>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-xs font-mono">{c.shortName}</span>
                  </div>
                  <div className="text-sm text-white/65 mt-1">
                    {c.organizer} · {c.frequency}
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className={["h-full bg-gradient-to-r", barCls(c.goldValue)].join(" ")} style={{ width: `${c.goldValue}%` }} />
                  </div>
                </div>
                <div className="col-span-12 md:col-span-2">
                  <span className="rounded-full border border-white/15 bg-white/5 px-2 py-1 text-xs">{c.category}</span>
                </div>
                <div className="col-span-12 md:col-span-2 flex md:justify-end gap-2">
                  <Link className="btn-ghost" to={`/competition/${c.id}`}>
                    查看详情
                  </Link>
                  <Link className="btn-primary" to={`/competition/${c.id}/questions`}>
                    题库练习
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

