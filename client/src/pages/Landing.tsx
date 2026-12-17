import { useEffect } from "react";
import { Link } from "react-router-dom";

const DEMO_URL =
  (import.meta.env.VITE_LANDING_DEMO_VIDEO as string | undefined)?.trim() ||
  "https://www.w3schools.com/html/mov_bbb.mp4";

const stats = [
  { value: "87%", label: "周计划完成率" },
  { value: "4.6x", label: "复习效率提升" },
  { value: "12m", label: "到首次产出时长" }
];

const tldrItems = [
  {
    title: "目标输入",
    desc: "输入你的方向、时间预算和当前基础。"
  },
  {
    title: "路线生成",
    desc: "AI 拆解阶段任务并给出每日优先级。"
  },
  {
    title: "实时重排",
    desc: "根据执行结果自动调整下一周学习计划。"
  }
];

const flowItems = [
  {
    title: "Plan",
    desc: "从一个学习目标拆成可执行的节点和里程碑。"
  },
  {
    title: "Practice",
    desc: "刷题系统跟踪掌握度，优先安排高收益题型。"
  },
  {
    title: "Project",
    desc: "把知识点转成实战产出，形成可展示成果。"
  },
  {
    title: "Review",
    desc: "错题与周报自动复盘，让下一步始终明确。"
  }
];

const stripItems = [
  {
    title: "动态排程，而不是固定课表",
    desc: "路线随你的真实进度变化，避免过载和中断。"
  },
  {
    title: "一个系统连接全部动作",
    desc: "计划、练习、项目、复习在同一条链路里连续发生。"
  },
  {
    title: "结果优先的学习方式",
    desc: "每周沉淀报告与作品，学习成果可以复盘也可展示。"
  }
];

const voices = [
  {
    quote: "以前每天都在找资料，现在每天都知道下一步做什么。",
    author: "陈同学 · 前端方向"
  },
  {
    quote: "路线会按我的节奏自动调整，终于能稳定持续地学下去。",
    author: "林同学 · 数据方向"
  }
];

export default function Landing() {
  useEffect(() => {
    const revealNodes = Array.from(
      document.querySelectorAll<HTMLElement>(".sf-reveal")
    );
    if (!revealNodes.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    revealNodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-bg landing-v3 min-h-full text-slate-100">
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/10 bg-[rgba(5,8,17,0.64)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-6">
          <Link to="/landing" className="sf-brand-mark sf-brand-solid sf-brand-nav sf-brand-accent">
            代码西行记
          </Link>

          <nav className="hidden items-center gap-7 text-sm md:flex">
            <a href="#platform" className="landing-link">
              平台
            </a>
            <a href="#curriculum" className="landing-link">
              路径
            </a>
            <a href="#intelligence" className="landing-link">
              工作流
            </a>
            <a href="#pricing" className="landing-link">
              开始使用
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-slate-300 transition hover:text-white">
              登录
            </Link>
            <Link to="/register" className="landing-pill-btn">
              立即注册
            </Link>
          </div>
        </div>
      </header>

      <main className="landing-main-v3">
        <section id="platform" className="landing-hero-v3">
          <div className="landing-hero-grid">
            <div className="landing-hero-stack">
              <p className="landing-kicker sf-hero-stagger">AI Learning Operating System</p>
              <h1 className="landing-headline sf-hero-stagger">
                把学习从“刷内容”
                <span className="landing-gradient-text"> 变成“做结果”</span>
              </h1>
              <p className="landing-subhead sf-hero-stagger">
                代码西行记 用一套可执行系统连接路线、练习、项目与复盘，让你每天都明确下一步并持续产出。
              </p>

              <div className="landing-hero-cta sf-hero-stagger">
                <Link to="/register" className="landing-cta-main">
                  免费开始
                </Link>
                <a className="landing-cta-ghost" href={DEMO_URL} target="_blank" rel="noreferrer">
                  观看演示
                </a>
              </div>

              <ul className="landing-stat-line sf-hero-stagger">
                {stats.map((item) => (
                  <li key={item.label}>
                    <strong>{item.value}</strong>
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="landing-hero-visual sf-reveal" aria-label="代码西行记 workflow visual">
              <div className="landing-live-pill">
                实时调度
                <span className="landing-live-dot h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <div className="landing-hero-wordmark">
                <span>PLAN</span>
                <span>PRACTICE</span>
                <span>PROJECT</span>
              </div>
              <p className="landing-hero-note">你的学习系统每 24 小时自动重算下一步优先级</p>
            </aside>
          </div>
        </section>

        <section id="curriculum" className="landing-block landing-tldr-block sf-reveal">
          <div className="landing-section-head">
            <p>学习路径</p>
            <h2>60 秒看懂 代码西行记 如何运转</h2>
          </div>

          <ol className="landing-tldr-list">
            {tldrItems.map((item, index) => (
              <li key={item.title}>
                <span className="landing-index">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="intelligence" className="landing-block landing-flow-block">
          <div className="landing-section-head sf-reveal">
            <p>核心工作流</p>
            <h2>一条链路连接全部学习动作</h2>
          </div>

          <div className="landing-flow-line">
            {flowItems.map((item, index) => (
              <article key={item.title} className="landing-flow-item sf-reveal">
                <span className="landing-flow-number">{index + 1}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-block landing-strip-block">
          <div className="landing-section-head sf-reveal">
            <p>平台优势</p>
            <h2>流行产品现在都在做的三件事</h2>
          </div>

          <div className="landing-strip-list">
            {stripItems.map((item, index) => (
              <article key={item.title} className="landing-strip sf-reveal">
                <span className="landing-strip-id">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-block landing-voice-block sf-reveal">
          <div className="landing-voice-grid">
            {voices.map((item) => (
              <blockquote key={item.author} className="landing-voice">
                <p>“{item.quote}”</p>
                <footer>{item.author}</footer>
              </blockquote>
            ))}
          </div>
        </section>

        <section id="pricing" className="landing-final-cta sf-reveal">
          <h2>准备开始你的学习闭环了吗？</h2>
          <p>注册账号，选择主语言，系统会立即生成第一条 AI 学习路线。</p>
          <div className="landing-final-actions">
            <Link to="/register" className="landing-cta-main">
              免费开始
            </Link>
            <Link to="/login" className="landing-cta-ghost">
              我已有账号
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="sf-brand-mark sf-brand-solid sf-brand-footer sf-brand-accent">代码西行记</div>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-slate-400">
              2026 代码西行记
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.14em] text-slate-300">
            <a href="#platform" className="transition hover:text-white">
              平台
            </a>
            <a href="#curriculum" className="transition hover:text-white">
              路径
            </a>
            <a href="#intelligence" className="transition hover:text-white">
              工作流
            </a>
            <a href="#pricing" className="transition hover:text-white">
              开始使用
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
