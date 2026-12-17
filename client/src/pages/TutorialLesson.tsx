import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getTutorial } from "../data/tutorials";

export default function TutorialLesson() {
  const { id, lessonId } = useParams<{ id: string; lessonId: string }>();
  const t = getTutorial(id ?? "");
  const lesson = t?.lessons.find((x) => x.id === (lessonId ?? ""));

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <Link to={`/tutorials/${id ?? ""}`} className="btn-ghost text-sm">
            ← 返回 {t?.name ?? "教程"}
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/language-setup" className="btn-ghost text-sm">下载/配置语言环境</Link>
            <Link to="/welcome" className="btn-ghost text-sm">更换主学习语言</Link>
            <Link to="/practice" className="btn-primary text-sm">
              去刷题练习
            </Link>
          </div>
        </div>

        {!t || !lesson ? (
          <div className="glass rounded-2xl p-6">
            <div className="text-lg font-bold text-[var(--text)]">未找到该章节</div>
            <p className="mt-2 text-sm text-[var(--text2)]">可能是链接已过期或章节尚未配置。</p>
          </div>
        ) : (
          <>
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-lg flex items-center justify-center font-bold text-black/80"
                  style={{ background: t.color }}
                >
                  {t.icon}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">{t.name} · 教程</div>
                  <div className="mt-1 text-2xl font-bold text-[var(--text)]">{lesson.title}</div>
                </div>
              </div>
              <p className="mt-4 text-[var(--text2)] leading-7 whitespace-pre-wrap">{lesson.concept}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">要点提示</div>
                <ul className="mt-3 space-y-2 text-sm text-[var(--text2)] leading-6 list-disc pl-5">
                  {lesson.tips.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>

              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">常见错误</div>
                <div className="mt-3 space-y-3">
                  {lesson.mistakes.map((m) => (
                    <div key={m.title} className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                      <div className="font-semibold text-[var(--text)]">{m.title}</div>
                      <div className="mt-1 text-sm text-[var(--text2)] leading-6 whitespace-pre-wrap">{m.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="text-lg font-bold text-[var(--text)]">示例代码</div>
                <span className="text-xs font-mono text-[var(--muted)]">{lesson.codeLang}</span>
              </div>
              <pre className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4 overflow-auto text-xs leading-6">
                <code>{lesson.code}</code>
              </pre>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">练习建议</div>
                <ol className="mt-3 space-y-2 text-sm text-[var(--text2)] leading-6 list-decimal pl-5">
                  {lesson.exercises.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ol>
              </div>
              <div className="glass rounded-2xl p-6">
                <div className="text-lg font-bold text-[var(--text)]">本节小结</div>
                <ul className="mt-3 space-y-2 text-sm text-[var(--text2)] leading-6 list-disc pl-5">
                  {lesson.summary.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

