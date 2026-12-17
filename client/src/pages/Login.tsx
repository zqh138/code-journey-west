import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../hooks/useAuth";
import { getPrimaryLanguage } from "../lib/language";

const CODE_LINES = [
  "// 欢迎来到 代码西行记",
  'const goal = "成为优秀的开发者"',
  "const path = await AI.generate(goal)",
  "path.nodes.forEach(node => {",
  "  node.learn() // 开始学习 ✨",
  "})",
];

function TypewriterCode() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (visible >= CODE_LINES.length) return;
    const t = setTimeout(() => setVisible((v) => v + 1), 300);
    return () => clearTimeout(t);
  }, [visible]);

  return (
    <div className="login-code-window">
      {CODE_LINES.map((line, i) => (
        <div
          key={i}
          className="login-code-line"
          style={{
            opacity: i < visible ? 1 : 0,
            transform: `translateY(${i < visible ? 0 : 8}px)`,
            transition: "opacity 0.4s ease, transform 0.4s ease",
            lineHeight: 1.8,
            whiteSpace: "pre",
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
}

const FEATURES = ["✨ AI 智能规划", "✨ 刷题练习", "✨ 实战项目"];

const STATS = [
  { value: "2.4M", label: "Nodes Generated" },
  { value: "98.4%", label: "Goal Completion" },
  { value: "12ms", label: "AI Response" },
];

export default function Login() {
  const nav = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">(
    location.pathname === "/register" ? "register" : "login"
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useMemo(
    () =>
      async (values: {
        name?: string;
        email: string;
        password: string;
        confirmPassword?: string;
      }) => {
        setBusy(true);
        setError(null);
        try {
          const email = values.email
            .replace(/[\s\u200B-\u200D\uFEFF]/g, "")
            .trim()
            .toLowerCase();
          const password = values.password.trim();
          const name = (values.name ?? "").trim();
          if (mode === "login") await login(email, password);
          else await register(name, email, password);
          nav(getPrimaryLanguage() ? "/dashboard" : "/welcome", { replace: true });
        } catch (e: any) {
          const message =
            e?.response?.data?.message ?? e?.message ?? "Failed";
          const issues = e?.response?.data?.issues;
          if (Array.isArray(issues) && issues.length) {
            const details = issues
              .map((it: any) => {
                const path = Array.isArray(it?.path)
                  ? it.path.join(".")
                  : "field";
                const msg = it?.message ?? "invalid";
                return `${path}: ${msg}`;
              })
              .join("\n");
            setError(`${message}\n${details}`);
          } else {
            setError(message);
          }
        } finally {
          setBusy(false);
        }
      },
    [login, register, mode, nav]
  );

  useEffect(() => {
    setMode(location.pathname === "/register" ? "register" : "login");
  }, [location.pathname]);

  return (
    <div className="login-page">
      <div className="login-brand">
        <div>
          <div className="login-brand-wordmark">代码西行记</div>
        </div>

        <div className="login-brand-body">
          <h1 className="login-hero-title">
            Hello, World! 👋
            <br />
            开启你的
            <br />
            编程学习之旅
          </h1>
          <p className="login-hero-sub">
            AI 驱动的个性化学习路径
            <br />
            让每一步都走得更有方向
          </p>

          <div className="login-feature-row">
            {FEATURES.map((f) => (
              <span key={f} className="login-feature-pill">
                {f}
              </span>
            ))}
          </div>

          <TypewriterCode />
        </div>

        <div className="login-stat-row">
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="login-stat-value">{s.value}</div>
              <div className="login-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-mobile-logo">
          <span className="login-brand-wordmark login-brand-wordmark--on-light">代码西行记</span>
        </div>

        <div style={{ width: 380, maxWidth: "100%", padding: "0 24px" }}>
          <AuthForm
            mode={mode}
            onSubmit={submit}
            switchMode={() =>
              nav(mode === "login" ? "/register" : "/login")
            }
            busy={busy}
            error={error}
          />
        </div>

        <div className="login-copyright">© 2026 代码西行记</div>
      </div>
    </div>
  );
}
