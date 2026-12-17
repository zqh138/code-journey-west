import { useMemo, useRef, useState } from "react";

type Props = {
  mode: "login" | "register";
  onSubmit: (values: {
    name?: string;
    email: string;
    password: string;
    confirmPassword?: string;
  }) => Promise<void>;
  switchMode: () => void;
  busy?: boolean;
  error?: string | null;
};

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#9ca3af"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#9ca3af"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export default function AuthForm({
  mode,
  onSubmit,
  switchMode,
  busy,
  error,
}: Props) {
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);
  const confirmRef = useRef<HTMLInputElement | null>(null);
  const [nonce, setNonce] = useState(0);
  const isDev = import.meta.env.DEV;
  const [pwStrength, setPwStrength] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const ids = {
    name: "sf_name",
    email: "sf_email",
    password: "sf_password",
    confirm: "sf_confirm",
  };

  const strengthMeta = useMemo(() => {
    const labels = ["很弱", "弱", "一般", "强", "很强"] as const;
    const colors = [
      "#ef4444",
      "#f97316",
      "#eab308",
      "#6366f1",
      "#10b981",
    ] as const;
    return {
      label: labels[pwStrength] ?? "很弱",
      color: colors[pwStrength] ?? "#ef4444",
    };
  }, [pwStrength]);

  const calcStrength = (pw: string) => {
    const s = pw ?? "";
    let score = 0;
    if (s.length >= 8) score++;
    if (s.length >= 12) score++;
    if (/[a-z]/.test(s) && /[A-Z]/.test(s)) score++;
    if (/\d/.test(s)) score++;
    if (/[^a-zA-Z0-9]/.test(s)) score++;
    return Math.min(4, Math.floor(score / 1.25));
  };

  const handleSubmit = async () => {
    setLocalError(null);
    const emailFromDom = String(emailRef.current?.value ?? "");
    const passwordFromDom = String(passwordRef.current?.value ?? "");
    const nameFromDom = String(nameRef.current?.value ?? "");
    const confirmFromDom = String(confirmRef.current?.value ?? "");
    if (mode === "register") {
      if (!confirmFromDom) {
        setLocalError("请确认密码");
        return;
      }
      if (passwordFromDom !== confirmFromDom) {
        setLocalError("两次输入的密码不一致");
        return;
      }
    }
    await onSubmit({
      name: mode === "register" ? nameFromDom : undefined,
      email: emailFromDom,
      password: passwordFromDom,
      confirmPassword: mode === "register" ? confirmFromDom : undefined,
    });
  };

  return (
    <div>
      <div>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: "#111827", margin: 0 }}>
          {mode === "login" ? "欢迎回来 👋" : "创建账号 ✨"}
        </h2>
        <p style={{ fontSize: 14, color: "#6b7280", marginTop: 4, marginBottom: 0 }}>
          {mode === "login" ? "Sign in to continue" : "Create your account"}
        </p>
      </div>

      {(error || localError) && (
        <div
          style={{
            marginTop: 20,
            padding: 12,
            borderRadius: 10,
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#dc2626",
            fontSize: 14,
            whiteSpace: "pre-wrap",
          }}
        >
          {localError ?? error}
        </div>
      )}

      <form
        style={{ marginTop: 32 }}
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {mode === "register" && (
            <div>
              <label
                htmlFor={ids.name}
                style={{
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#374151",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                Name
              </label>
              <input
                id={ids.name}
                name="name"
                autoComplete="off"
                key={`name-${nonce}-${mode}`}
                ref={nameRef}
                className="login-input"
                placeholder="Your name"
              />
            </div>
          )}

          <div>
            <label
              htmlFor={ids.email}
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "#374151",
                display: "block",
                marginBottom: 6,
              }}
            >
              Email
            </label>
            <input
              id={ids.email}
              name="email"
              autoComplete="off"
              inputMode="email"
              key={`email-${nonce}-${mode}`}
              ref={emailRef}
              className="login-input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor={ids.password}
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "#374151",
                display: "block",
                marginBottom: 6,
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                id={ids.password}
                name="password"
                autoComplete="off"
                key={`password-${nonce}-${mode}`}
                ref={passwordRef}
                className="login-input"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                style={{ paddingRight: 44 }}
                onChange={(e) => setPwStrength(calcStrength(e.target.value))}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          {mode === "register" && (
            <>
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontSize: 12, color: "#6b7280" }}>密码强度</span>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>
                    {strengthMeta.label}
                  </span>
                </div>
                <div
                  style={{
                    height: 6,
                    borderRadius: 6,
                    background: "#f3f4f6",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${(pwStrength + 1) * 20}%`,
                      background: strengthMeta.color,
                      borderRadius: 6,
                      transition: "all 0.3s",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor={ids.confirm}
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "#374151",
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  确认密码
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id={ids.confirm}
                    name="confirmPassword"
                    autoComplete="off"
                    key={`confirm-${nonce}-${mode}`}
                    ref={confirmRef}
                    className="login-input"
                    placeholder="••••••••"
                    type={showConfirm ? "text" : "password"}
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirm(!showConfirm)}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <EyeIcon open={showConfirm} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          className="login-btn"
          disabled={busy}
          type="button"
          onClick={handleSubmit}
        >
          {busy ? "Please wait..." : mode === "login" ? "Login" : "Register"}
        </button>
      </form>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          margin: "20px 0",
          gap: 12,
        }}
      >
        <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
        <span style={{ fontSize: 13, color: "#9ca3af" }}>或者</span>
        <div style={{ flex: 1, height: 1, background: "#e5e7eb" }} />
      </div>

      <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
        {isDev && (
          <button
            type="button"
            style={{
              fontSize: 13,
              color: "var(--login-indigo, #4f46e5)",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
            onClick={() => {
              if (emailRef.current)
                emailRef.current.value = "test@scholorflow.local";
              if (passwordRef.current)
                passwordRef.current.value = "Test123456";
              if (confirmRef.current)
                confirmRef.current.value = "Test123456";
              if (nameRef.current && mode === "register")
                nameRef.current.value = "Test User";
            }}
          >
            Use test account
          </button>
        )}
        <button
          type="button"
          style={{
            fontSize: 13,
            color: "#9ca3af",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
          onClick={() => setNonce((n) => n + 1)}
        >
          Clear autofill
        </button>
      </div>

      <div
        style={{
          marginTop: 24,
          textAlign: "center",
          fontSize: 14,
          color: "#6b7280",
        }}
      >
        {mode === "login" ? "还没有账号？" : "已有账号？"}
        <button
          type="button"
          onClick={switchMode}
          disabled={busy}
          style={{
            color: "var(--login-indigo, #4f46e5)",
            background: "none",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 14,
            marginLeft: 4,
          }}
        >
          {mode === "login" ? "立即注册 →" : "登录 →"}
        </button>
      </div>
    </div>
  );
}
