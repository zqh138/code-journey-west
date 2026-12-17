import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { ProjectDifficulty, ProjectLanguage, ProjectStatus, useProjects } from "../hooks/useProjects";
import { getPrimaryLanguage, toProjectLanguage } from "../lib/language";

function langLabel(v: ProjectLanguage) {
  if (v === "javascript") return "JavaScript";
  if (v === "python") return "Python";
  if (v === "java") return "Java";
  if (v === "go") return "Go";
  return "Fullstack";
}

function difficultyLabel(v: ProjectDifficulty) {
  if (v === "beginner") return "初级";
  if (v === "intermediate") return "中级";
  return "高级";
}

function statusLabel(v: ProjectStatus) {
  if (v === "not_started") return "未开始";
  if (v === "in_progress") return "进行中";
  return "已完成";
}

function chipTone(v: ProjectDifficulty) {
  if (v === "beginner") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (v === "intermediate") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-rose-50 text-rose-700 border-rose-200";
}

export default function Projects() {
  const [language, setLanguage] = useState<"" | ProjectLanguage>(() => {
    const primary = getPrimaryLanguage();
    return primary ? (toProjectLanguage(primary) as "" | ProjectLanguage) : "";
  });
  const [difficulty, setDifficulty] = useState<"" | ProjectDifficulty>("");
  const [status, setStatus] = useState<"" | ProjectStatus>("");

  const filters = useMemo(
    () => ({
      language: language || undefined,
      difficulty: difficulty || undefined,
      status: status || undefined
    }),
    [language, difficulty, status]
  );

  const q = useProjects(filters);

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="px-6 pb-10 space-y-4">
        <section className="glass rounded-2xl p-5">
          <h1 className="text-3xl font-black tracking-tight">项目中心</h1>
          <p className="mt-1 text-[var(--text2)]">通过真实项目边做边学，逐步沉淀可展示的作品。</p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <select className="input" value={language} onChange={(e) => setLanguage(e.target.value as "" | ProjectLanguage)}>
              <option value="">语言：全部</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="go">Go</option>
              <option value="fullstack">Fullstack</option>
            </select>

            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value as "" | ProjectDifficulty)}>
              <option value="">难度：全部</option>
              <option value="beginner">初级</option>
              <option value="intermediate">中级</option>
              <option value="advanced">高级</option>
            </select>

            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as "" | ProjectStatus)}>
              <option value="">状态：全部</option>
              <option value="not_started">未开始</option>
              <option value="in_progress">进行中</option>
              <option value="done">已完成</option>
            </select>
          </div>
        </section>

        {q.isLoading ? <div className="glass rounded-2xl p-5">项目加载中...</div> : null}
        {q.isError ? <div className="glass rounded-2xl p-5 text-red-600">项目加载失败。</div> : null}

        {!q.isLoading && !q.isError ? (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(q.data ?? []).map((p) => (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="glass rounded-2xl p-5 transition hover:border-[var(--border2)] hover:shadow-[0_10px_24px_-16px_rgba(17,24,39,0.45)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-4xl leading-none">{p.coverEmoji}</span>
                  <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${chipTone(p.difficulty)}`}>
                    {difficultyLabel(p.difficulty)}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold text-[var(--text)]">{p.title}</h2>
                <p className="mt-2 line-clamp-2 text-sm text-[var(--text2)]">{p.description}</p>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg2)] px-2 py-1">{langLabel(p.language)}</span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg2)] px-2 py-1">{statusLabel(p.status)}</span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg2)] px-2 py-1">{p.estimatedDays} 天</span>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-[var(--muted)]">进度 {p.progress}%</span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)]">
                    进入 <span aria-hidden>→</span>
                  </span>
                </div>
              </Link>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
}
