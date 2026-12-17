import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

type SetupLink = { label: string; desc: string; href: string };

const LINKS: SetupLink[] = [
  { label: ".NET SDK（C#）", desc: "下载并安装 .NET 8+（含 dotnet CLI）", href: "https://dotnet.microsoft.com/download" },
  { label: "Node.js（JavaScript/TypeScript）", desc: "前端/全栈开发常用运行环境", href: "https://nodejs.org/en/download" },
  { label: "Python", desc: "建议安装 3.10+，并配置 pip", href: "https://www.python.org/downloads/" },
  { label: "Java JDK", desc: "建议 JDK 17+（LTS）", href: "https://adoptium.net/" },
  { label: "C++（MSVC / Visual Studio）", desc: "Windows 推荐安装 VS Community + C++ 工作负载", href: "https://visualstudio.microsoft.com/vs/community/" },
  { label: "Go", desc: "安装 Go 1.21+ 并配置 GOPATH（可选）", href: "https://go.dev/dl/" },
  { label: "Rust", desc: "使用 rustup 一键安装工具链", href: "https://www.rust-lang.org/tools/install" },
  { label: "Swift", desc: "Windows 可用 Swift for Windows（实验性）或在 macOS/Xcode", href: "https://www.swift.org/download/" },
  { label: "Kotlin", desc: "JDK + IntelliJ IDEA / Android Studio", href: "https://kotlinlang.org/docs/getting-started.html" },
  { label: "PHP", desc: "Windows 可用官方 zip 或集成环境", href: "https://www.php.net/downloads.php" },
  { label: "Ruby", desc: "Windows 推荐 RubyInstaller", href: "https://rubyinstaller.org/" },
];

export default function LanguageSetup() {
  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />
      <div className="px-6 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <Link to="/guide" className="btn-ghost text-sm">
            ← 返回新手指南
          </Link>
          <Link to="/welcome" className="btn-primary text-sm">
            选择主学习语言
          </Link>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">语言环境配置</div>
          <h1 className="mt-2 text-3xl font-bold text-[var(--text)]">下载与安装</h1>
          <p className="mt-3 text-[var(--text2)] leading-7">
            这里提供各语言的官方安装入口。点击将以新窗口打开，避免影响当前学习流程。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {LINKS.map((x) => (
            <a
              key={x.href}
              href={x.href}
              target="_blank"
              rel="noreferrer"
              className="glass rounded-2xl p-5 block hover:shadow-[0_10px_24px_rgba(17,24,39,0.08)] transition"
            >
              <div className="text-lg font-bold text-[var(--text)]">{x.label}</div>
              <div className="mt-1 text-sm text-[var(--text2)] leading-6">{x.desc}</div>
              <div className="mt-3 text-xs text-[var(--accent)] font-semibold">打开下载页 →</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

