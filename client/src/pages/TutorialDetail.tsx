import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getTutorial } from "../data/tutorials";

export default function TutorialDetail() {
  const { id } = useParams<{ id: string }>();
  const t = getTutorial(id ?? "");

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/guide" className="btn-ghost text-sm">
            ← 返回新手指南
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/language-setup" className="btn-ghost text-sm">
              下载/配置语言环境
            </Link>
            <Link to="/welcome" className="btn-ghost text-sm">
              更换主学习语言
            </Link>
          </div>
        </div>

        {!t ? (
          <div className="glass rounded-2xl p-6">
            <div className="text-lg font-bold text-[var(--text)]">未找到该教程</div>
            <p className="mt-2 text-sm text-[var(--text2)]">可能是链接已过期或教程尚未配置。</p>
          </div>
        ) : (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center font-bold text-black/80"
                style={{ background: t.color }}
              >
                {t.icon}
              </div>
              <div>
                <div className="text-2xl font-bold text-[var(--text)]">{t.name}</div>
                <div className="text-sm text-[var(--text2)]">{t.lessons.length} 节核心课程</div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {t.lessons.map((lesson, idx) => (
                <Link
                  key={lesson.id}
                  to={`/tutorials/${t.id}/${lesson.id}`}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4 block hover:shadow-[0_10px_24px_rgba(17,24,39,0.08)] transition"
                >
                  <div className="text-xs text-[var(--muted)]">第 {idx + 1} 节</div>
                  <div className="mt-1 font-semibold text-[var(--text)]">{lesson.title}</div>
                  <p className="mt-2 text-sm leading-6 text-[var(--text2)] line-clamp-3">{lesson.concept}</p>
                  <div className="mt-3 text-xs text-[var(--accent)] font-semibold">进入本节 →</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

