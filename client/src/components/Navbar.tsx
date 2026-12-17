import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Avatar from "./Avatar";
import { useForumNotifications } from "../hooks/useForum";
import { getPrimaryLanguage, getLanguageInfo } from "../lib/language";

export default function Navbar() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [openBell, setOpenBell] = useState(false);
  const bellMenuRef = useRef<HTMLDivElement | null>(null);
  const bellBtnRef = useRef<HTMLButtonElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const accountBtnRef = useRef<HTMLButtonElement | null>(null);
  const [bellPos, setBellPos] = useState<{ top: number; right: number; width: number } | null>(null);
  const [accountPos, setAccountPos] = useState<{ top: number; right: number; width: number } | null>(null);
  const n = useForumNotifications();
  const [seenAt, setSeenAt] = useState<string | null>(() => localStorage.getItem("sf_notify_seen_at"));

  useEffect(() => {
    const v = localStorage.getItem("sf_notify_seen_at");
    setSeenAt(v);
  }, []);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setOpenBell(false);
      }
    };

    document.addEventListener("keydown", handleKeydown);
    return () => {
      document.removeEventListener("keydown", handleKeydown);
    };
  }, []);

  useLayoutEffect(() => {
    if (!openBell) return;
    const el = bellBtnRef.current;
    if (!el) return;
    const compute = () => {
      const r = el.getBoundingClientRect();
      setBellPos({
        top: Math.round(r.bottom + 8),
        right: Math.round(window.innerWidth - r.right),
        width: 320,
      });
    };
    compute();
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, [openBell]);

  useLayoutEffect(() => {
    if (!open) return;
    const el = accountBtnRef.current;
    if (!el) return;
    const compute = () => {
      const r = el.getBoundingClientRect();
      setAccountPos({
        top: Math.round(r.bottom + 8),
        right: Math.round(window.innerWidth - r.right),
        width: Math.round(Math.max(r.width, 280)),
      });
    };
    compute();
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, [open]);

  const items = useMemo(
    () => [
      { label: "社区论坛", to: "/forum" },
      { label: "实战项目", to: "/projects" },
      { label: "刷题练习", to: "/practice" },
      { label: "排行榜", to: "/leaderboard" },
      { label: "职业规划", to: "/career" },
      { label: "竞赛中心", to: "/competition" },
      { label: "学习报告", to: "/reports" },
      { label: "代码收藏", to: "/snippets" },
      { label: "错题本", to: "/wrong-book" },
      { label: "新手指南", to: "/guide" },
      { label: "个人信息", to: "/profile" },
      { label: "设置", to: "/settings" }
    ],
    []
  );

  const hasUnread = !!(n.data?.latestAt && (!seenAt || +new Date(n.data.latestAt) > +new Date(seenAt)));

  const primaryLang = getPrimaryLanguage();
  const langInfo = getLanguageInfo(primaryLang);

  return (
    <div className="px-6 py-4 flex items-center justify-between relative z-[10000] bg-[var(--surface)] border-b border-[var(--border)] shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="flex items-center gap-3">
        <Link to="/dashboard" className="group">
          <div className="sf-brand-mark sf-brand-solid sf-brand-nav sf-brand-accent">代码西行记</div>
        </Link>
        {langInfo && (
          <Link to="/welcome" className="nav-lang-tag" title="点击切换学习语言">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: langInfo.color,
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            {langInfo.name}
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          className="btn-ghost text-sm"
          onClick={() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
          }}
          title="搜索 (Ctrl+K)"
        >
          搜索
        </button>
        <Link to="/forum" className="btn-ghost text-sm hidden md:inline-flex">
          社区论坛
        </Link>
        <Link to="/projects" className="btn-ghost text-sm hidden md:inline-flex">
          实战项目
        </Link>
        <Link to="/practice" className="btn-ghost text-sm hidden md:inline-flex">
          刷题练习
        </Link>
        <Link to="/leaderboard" className="btn-ghost text-sm hidden md:inline-flex">
          排行榜
        </Link>
        <Link to="/career" className="btn-ghost text-sm hidden md:inline-flex">
          职业规划
        </Link>
        <Link to="/competition" className="btn-ghost text-sm hidden md:inline-flex">
          竞赛中心
        </Link>
        <Link to="/guide" className="btn-ghost text-sm">
          新手指南
        </Link>

        <div ref={bellMenuRef} className="relative">
          <button
            className="btn-ghost relative"
            ref={bellBtnRef}
            onClick={() => {
              const latest = n.data?.latestAt;
              if (latest) {
                localStorage.setItem("sf_notify_seen_at", latest);
                setSeenAt(latest);
              }
              setOpen(false);
              setOpenBell((v) => !v);
            }}
          >
            消息
            {hasUnread ? <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-500" /> : null}
          </button>

          {openBell && bellPos
            ? createPortal(
                <div
                  className="glass rounded-2xl overflow-hidden border border-white/10 pointer-events-auto"
                  style={{
                    position: "fixed",
                    top: bellPos.top,
                    right: bellPos.right,
                    width: bellPos.width,
                    maxHeight: 360,
                    overflowY: "auto",
                    zIndex: 2147483600,
                  }}
                  role="menu"
                >
                  <div className="px-4 py-3 border-b border-white/10 text-sm font-semibold">通知</div>
                  {(n.data?.items ?? []).length === 0 ? (
                    <div className="px-4 py-6 text-sm text-white/60">暂无通知</div>
                  ) : (
                    (n.data?.items ?? []).map((x) => (
                      <Link
                        key={x.id}
                        to={`/forum/${x.postId}`}
                        className="block px-4 py-3 border-b border-white/5 hover:bg-white/10 transition"
                        onClick={() => setOpenBell(false)}
                      >
                        <div className="text-sm">
                          <span className="text-brand-200">{x.actorName}</span>
                          {x.type === "post_reply" ? " 回复了你的帖子" : " 回复了你的评论"}
                        </div>
                        <div className="text-xs text-white/60 mt-1 line-clamp-1">{x.postTitle}</div>
                      </Link>
                    ))
                  )}
                </div>,
                document.body
              )
            : null}
        </div>

        <div ref={accountMenuRef} className="relative z-[9999]">
          <button
            type="button"
            className="glass rounded-full px-3 py-2 flex items-center gap-3 transition hover:border-[var(--border2)]"
            ref={accountBtnRef}
            onClick={() => {
              setOpenBell(false);
              setOpen((v) => !v);
            }}
          >
            <div className="hidden text-sm text-[var(--text2)] sm:block">{user?.name ?? "用户"}</div>
            <Avatar name={user?.name ?? "User"} size={34} />
          </button>

          {open && accountPos
            ? createPortal(
                <div
                  className="glass rounded-2xl overflow-hidden border border-white/10 pointer-events-auto"
                  style={{
                    position: "fixed",
                    top: accountPos.top,
                    right: accountPos.right,
                    width: 320,
                    zIndex: 2147483600,
                  }}
                  role="menu"
                >
                  <div className="px-4 py-3 border-b border-white/10">
                    <div className="text-sm font-semibold truncate">{user?.name ?? "用户"}</div>
                    <div className="text-xs font-mono text-white/50 truncate">{user?.email ?? ""}</div>
                  </div>
                  <div className="py-1">
                    {items.map((it) => (
                      <Link
                        key={it.to}
                        to={it.to}
                        aria-current={pathname === it.to ? "page" : undefined}
                        className="w-full text-left block px-4 py-2 text-sm hover:bg-white/10 transition"
                        onClick={() => setOpen(false)}
                      >
                        {it.label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      className="w-full text-left px-4 py-2 text-sm hover:bg-white/10 transition text-red-200"
                      onClick={() => {
                        setOpen(false);
                        logout();
                        nav("/login", { replace: true });
                      }}
                    >
                      退出登录
                    </button>
                  </div>
                </div>,
                document.body
              )
            : null}
        </div>
      </div>
    </div>
  );
}
