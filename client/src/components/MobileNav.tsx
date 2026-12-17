import { Link, useLocation } from "react-router-dom";

const tabs = [
  { to: "/dashboard", icon: "首页", label: "首页" },
  { to: "/practice", icon: "练习", label: "练习" },
  { to: "/projects", icon: "项目", label: "项目" },
  { to: "/forum", icon: "论坛", label: "论坛" },
  { to: "/profile", icon: "我的", label: "我的" }
];

export default function MobileNav() {
  const { pathname } = useLocation();

  return (
    <nav className="mobile-bottom-nav">
      {tabs.map((t) => (
        <Link
          key={t.to}
          to={t.to}
          className={pathname.startsWith(t.to) ? "active" : ""}
        >
          <span className="nav-icon">{t.icon}</span>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
