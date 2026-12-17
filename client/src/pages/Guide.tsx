import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import { ALL_TUTORIALS } from "../data/tutorials";

const QUICK_STEPS = [
  {
    title: "选择学习方向",
    desc: "先在欢迎页选择主语言，系统会自动调整推荐内容。",
    to: "/welcome",
  },
  {
    title: "生成学习路径",
    desc: "输入目标后由 AI 生成可执行路线，按节点逐步推进。",
    to: "/dashboard",
  },
  {
    title: "练习与复盘",
    desc: "通过刷题、项目和报告持续巩固，形成闭环学习。",
    to: "/practice",
  },
];

export default function Guide() {
  return (
    <div className="min-h-full sf-content-layer">
      <Navbar />

      <div className="px-6 pb-10 space-y-6">
        <section className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">新手指南</div>
          <h1 className="mt-2 text-3xl font-bold text-[var(--text)]">欢迎使用 代码西行记</h1>
          <p className="mt-3 text-[var(--text2)] leading-7">
            代码西行记 是一个面向计算机学习者的学习平台。你可以从 AI 路径规划出发，
            结合刷题、项目和社区交流，把学习目标拆成每天都能执行的行动。
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/dashboard" className="btn-primary">开始生成学习路径</Link>
            <Link to="/practice" className="btn-ghost">先去刷题练习</Link>
            <Link to="/language-setup" className="btn-ghost">下载/配置语言环境</Link>
            <Link to="/welcome" className="btn-ghost">更换主学习语言</Link>
          </div>
        </section>

        <section className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-[var(--text)]">快速开始</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {QUICK_STEPS.map((step, idx) => (
              <Link
                key={step.title}
                to={step.to}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4 block hover:shadow-[0_10px_24px_rgba(17,24,39,0.08)] transition"
              >
                <div className="text-xs text-[var(--muted)]">第 {idx + 1} 步</div>
                <div className="mt-1 font-semibold text-[var(--text)]">{step.title}</div>
                <p className="mt-2 text-sm leading-6 text-[var(--text2)]">{step.desc}</p>
                <div className="mt-3 text-xs text-[var(--accent)] font-semibold">点击进入 →</div>
              </Link>
            ))}
          </div>
        </section>

        <section className="glass rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-[var(--text)]">语言课程总览</h2>
          <p className="mt-2 text-sm text-[var(--text2)]">
            当前内置 {ALL_TUTORIALS.length} 门主流语言教程，每门语言都包含基础概念、常见坑位和练习建议。
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {ALL_TUTORIALS.map((tutorial) => (
              <Link
                key={tutorial.id}
                to={`/tutorials/${tutorial.id}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4 block hover:shadow-[0_10px_24px_rgba(17,24,39,0.08)] transition"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center font-bold text-black/80"
                    style={{ background: tutorial.color }}
                  >
                    {tutorial.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--text)]">{tutorial.name}</div>
                    <div className="text-xs text-[var(--text3)]">{tutorial.lessons.length} 节核心课程</div>
                  </div>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-[var(--text2)]">
                  {tutorial.lessons.slice(0, 3).map((lesson) => (
                    <li key={lesson.id}>• {lesson.title}</li>
                  ))}
                </ul>
                <div className="mt-3 text-xs text-[var(--accent)] font-semibold">查看教程 →</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
