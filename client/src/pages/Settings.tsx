import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import { useAuth } from "../hooks/useAuth";
import { api } from "../api/client";
import { applyTheme, getSavedTheme, themes, type ThemeKey } from "../theme";

type Section = "profile" | "security" | "appearance" | "notifications" | "about";

function pwStrength(pw: string) {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: "弱", pct: 33, cls: "bg-red-500" };
  if (score <= 3) return { label: "中", pct: 66, cls: "bg-amber-500" };
  return { label: "强", pct: 100, cls: "bg-emerald-500" };
}

function Toggle({ value, onChange }: { value: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      className={[
        "relative h-7 w-12 rounded-full border transition",
        value ? "border-[var(--accent)] bg-[var(--accent-lt)]" : "border-[var(--border2)] bg-[var(--bg2)]"
      ].join(" ")}
      onClick={() => onChange(!value)}
    >
      <span
        className="absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition"
        style={{ left: value ? 25 : 3 }}
      />
    </button>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const repoUrl = (import.meta.env.VITE_REPO_URL as string | undefined)?.trim();

  const [section, setSection] = useState<Section>("profile");

  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState((user as any)?.bio ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  const [themeKey, setThemeKey] = useState<ThemeKey>(() => getSavedTheme());
  const [lang, setLang] = useState<"zh" | "en">(() => (localStorage.getItem("sf_lang") as "zh" | "en") ?? "zh");
  const [rankdir, setRankdir] = useState<"LR" | "TB">(() => (localStorage.getItem("sf_rankdir") as "LR" | "TB") ?? "TB");

  const [n1, setN1] = useState(() => localStorage.getItem("sf_notify_remind") === "1");
  const [n2, setN2] = useState(() => localStorage.getItem("sf_notify_ai") === "1");
  const [n3, setN3] = useState(() => localStorage.getItem("sf_notify_weekly") === "1");

  const sections = useMemo(
    () => [
      { id: "profile" as const, label: "个人资料" },
      { id: "security" as const, label: "账号安全" },
      { id: "appearance" as const, label: "外观设置" },
      { id: "notifications" as const, label: "通知设置" },
      { id: "about" as const, label: "关于" }
    ],
    []
  );

  return (
    <div className="min-h-full roadmap-bg">
      <Navbar />

      <div className="grid grid-cols-12 gap-6 px-6 pb-10">
        <aside className="col-span-12 lg:col-span-3">
          <div className="glass rounded-2xl p-3">
            {sections.map((item) => (
              <button
                key={item.id}
                type="button"
                className={[
                  "mb-2 w-full rounded-lg border px-4 py-3 text-left text-sm transition",
                  section === item.id
                    ? "border-[var(--accent)] bg-[var(--accent-lt)] font-semibold text-[var(--accent)]"
                    : "border-transparent text-[var(--text2)] hover:border-[var(--border)] hover:bg-[var(--bg2)]"
                ].join(" ")}
                onClick={() => setSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </aside>

        <main className="col-span-12 space-y-4 lg:col-span-9">
          {section === "profile" ? (
            <section className="glass rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-[var(--text)]">个人资料</h2>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-4">
                  <Avatar name={user?.name ?? "User"} size={52} />
                  <div>
                    <div className="font-semibold text-[var(--text)]">头像</div>
                    <div className="text-sm text-[var(--text2)]">头像会根据你的昵称自动更新。</div>
                  </div>
                </div>
                <Link className="btn-ghost" to="/profile">
                  打开个人页
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm text-[var(--text2)]">昵称</label>
                  <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm text-[var(--text2)]">邮箱</label>
                  <div className="input mt-1 cursor-not-allowed opacity-70">{user?.email ?? ""}</div>
                </div>
              </div>

              <div>
                <label className="text-sm text-[var(--text2)]">个人简介（最多 100 字）</label>
                <textarea
                  className="input mt-1 h-24 resize-none"
                  maxLength={100}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
                <div className="mt-1 text-xs text-[var(--muted)]">{bio.length}/100</div>
              </div>

              {profileMsg ? <p className="text-sm text-[var(--text2)]">{profileMsg}</p> : null}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={savingProfile}
                  onClick={async () => {
                    setSavingProfile(true);
                    setProfileMsg(null);
                    try {
                      const res = await api.put("/api/users/profile", { name: name.trim(), bio });
                      localStorage.setItem("sf_user", JSON.stringify(res.data));
                      document.dispatchEvent(new Event("sf_user_updated"));
                      setProfileMsg("保存成功。");
                    } catch (e: any) {
                      setProfileMsg(e?.response?.data?.message ?? "保存失败。");
                    } finally {
                      setSavingProfile(false);
                    }
                  }}
                >
                  {savingProfile ? "保存中..." : "保存资料"}
                </button>

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    logout();
                    window.location.href = "/login";
                  }}
                >
                  退出登录
                </button>
              </div>
            </section>
          ) : null}

          {section === "security" ? (
            <section className="glass rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-[var(--text)]">账号安全</h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="text-sm text-[var(--text2)]">当前密码</label>
                  <input className="input mt-1" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm text-[var(--text2)]">新密码</label>
                  <input className="input mt-1" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm text-[var(--text2)]">确认新密码</label>
                  <input className="input mt-1" type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-3">
                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>密码强度</span>
                  <span>{pwStrength(newPw).label}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/70">
                  <div className={`h-full ${pwStrength(newPw).cls}`} style={{ width: `${pwStrength(newPw).pct}%` }} />
                </div>
              </div>

              {pwMsg ? <p className="text-sm text-[var(--text2)]">{pwMsg}</p> : null}

              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={savingPw}
                  onClick={async () => {
                    setPwMsg(null);
                    if (!currentPw || !newPw) {
                      setPwMsg("请填写完整信息。");
                      return;
                    }
                    if (newPw !== confirmPw) {
                      setPwMsg("两次输入的新密码不一致。");
                      return;
                    }

                    setSavingPw(true);
                    try {
                      await api.put("/api/users/password", { currentPassword: currentPw, newPassword: newPw });
                      setPwMsg("密码更新成功。");
                      setCurrentPw("");
                      setNewPw("");
                      setConfirmPw("");
                    } catch (e: any) {
                      setPwMsg(e?.response?.data?.message ?? "密码更新失败。");
                    } finally {
                      setSavingPw(false);
                    }
                  }}
                >
                  {savingPw ? "更新中..." : "更新密码"}
                </button>
              </div>
            </section>
          ) : null}

          {section === "appearance" ? (
            <section className="glass rounded-2xl p-6 space-y-5">
              <h2 className="text-xl font-bold text-[var(--text)]">外观设置</h2>

              <div>
                <p className="text-sm font-semibold text-[var(--text)]">主题色</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {(Object.keys(themes) as ThemeKey[]).map((k) => {
                    const selected = themeKey === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        className={[
                          "h-10 w-10 rounded-full border-2 transition",
                          selected ? "scale-110 border-[var(--text)]" : "border-transparent"
                        ].join(" ")}
                        style={{ background: themes[k].accent }}
                        onClick={() => {
                          setThemeKey(k);
                          applyTheme(k);
                        }}
                        aria-label={`theme-${k}`}
                      />
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[var(--text)]">界面语言偏好</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className={lang === "zh" ? "btn-primary" : "btn-ghost"}
                    onClick={() => {
                      setLang("zh");
                      localStorage.setItem("sf_lang", "zh");
                    }}
                  >
                    中文
                  </button>
                  <button
                    type="button"
                    className={lang === "en" ? "btn-primary" : "btn-ghost"}
                    onClick={() => {
                      setLang("en");
                      localStorage.setItem("sf_lang", "en");
                    }}
                  >
                    English
                  </button>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-[var(--text)]">路线图方向</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className={rankdir === "LR" ? "btn-primary" : "btn-ghost"}
                    onClick={() => {
                      setRankdir("LR");
                      localStorage.setItem("sf_rankdir", "LR");
                    }}
                  >
                    从左到右
                  </button>
                  <button
                    type="button"
                    className={rankdir === "TB" ? "btn-primary" : "btn-ghost"}
                    onClick={() => {
                      setRankdir("TB");
                      localStorage.setItem("sf_rankdir", "TB");
                    }}
                  >
                    从上到下
                  </button>
                </div>
              </div>
            </section>
          ) : null}

          {section === "notifications" ? (
            <section className="glass rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-[var(--text)]">通知设置</h2>

              {[
                { key: "sf_notify_remind", label: "学习提醒", value: n1, set: setN1 },
                { key: "sf_notify_ai", label: "AI 生成完成提醒", value: n2, set: setN2 },
                { key: "sf_notify_weekly", label: "每周学习报告", value: n3, set: setN3 }
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg2)] px-4 py-3">
                  <span className="font-medium text-[var(--text)]">{item.label}</span>
                  <Toggle
                    value={item.value}
                    onChange={(next) => {
                      item.set(next as any);
                      localStorage.setItem(item.key, next ? "1" : "0");
                    }}
                  />
                </div>
              ))}
            </section>
          ) : null}

          {section === "about" ? (
            <section className="glass rounded-2xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-[var(--text)]">关于</h2>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                <p className="text-sm text-[var(--text2)]">代码西行记</p>
                <p className="mt-1 text-lg font-semibold text-[var(--text)]">版本 1.0.0</p>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg2)] p-4">
                <p className="text-sm font-semibold text-[var(--text)]">技术栈</p>
                <p className="mt-1 text-sm text-[var(--text2)]">React、Node.js、PostgreSQL/SQLite、AI 助手</p>
              </div>

              {repoUrl ? (
                <a className="btn-ghost inline-flex" href={repoUrl} target="_blank" rel="noreferrer">
                  GitHub 仓库
                </a>
              ) : (
                <Link className="btn-ghost inline-flex" to="/forum">
                  论坛反馈
                </Link>
              )}
            </section>
          ) : null}
        </main>
      </div>
    </div>
  );
}

