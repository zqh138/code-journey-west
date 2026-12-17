import { useState, type CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  LANGUAGES,
  type LanguageInfo,
  type PrimaryLanguage,
  getPrimaryLanguage,
  setPrimaryLanguage,
  getLanguageInfo,
} from "../lib/language";

function LangIcon({ lang }: { lang: LanguageInfo }) {
  const dark = ["#f7df1e"].includes(lang.color);
  return (
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 12,
        background: lang.color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: dark ? "#1a1a1a" : "#fff",
        fontWeight: 800,
        fontSize: lang.abbr.length > 2 ? 13 : 16,
        fontFamily: "'JetBrains Mono', monospace",
        flexShrink: 0,
      }}
    >
      {lang.abbr}
    </div>
  );
}

function HeatBadge({ heat }: { heat: LanguageInfo["heat"] }) {
  const cls =
    heat === "极热"
      ? "wc-heat-hot"
      : heat === "热门"
        ? "wc-heat-warm"
        : "wc-heat-stable";
  return <span className={`wc-heat ${cls}`}>{heat}</span>;
}

export default function Welcome() {
  const nav = useNavigate();
  const { token } = useAuth();
  const existing = getPrimaryLanguage();
  const [selected, setSelected] = useState<PrimaryLanguage | null>(existing);

  const selectedInfo = getLanguageInfo(selected);

  const handleStart = () => {
    if (!selected) return;
    setPrimaryLanguage(selected);
    if (token) {
      nav("/dashboard", { replace: true });
    } else {
      nav("/login");
    }
  };

  return (
    <div className="wc-page wc-v2">
      <div className="wc-top">
        <span className="wc-brand sf-brand-mark sf-brand-solid sf-brand-welcome sf-brand-accent">代码西行记</span>
        {existing && token && (
          <button
            className="wc-skip"
            onClick={() => nav("/dashboard", { replace: true })}
          >
            跳过 →
          </button>
        )}
      </div>

      <div className="wc-hero">
        <div className="wc-header">
          <span className="wc-eyebrow">学习入口</span>
          <h1 className="wc-title">你想学习哪种编程语言？</h1>
          <p className="wc-subtitle">
            选择后，代码西行记会基于你的方向生成专属路线、练习和项目建议。
          </p>
        </div>

        <div className="wc-selected-card">
          <p className="wc-selected-label">当前选择</p>
          {selectedInfo ? (
            <>
              <div className="wc-selected-name-row">
                <LangIcon lang={selectedInfo} />
                <div>
                  <div className="wc-selected-name">{selectedInfo.name}</div>
                  <div className="wc-selected-desc">{selectedInfo.desc}</div>
                </div>
              </div>
              <div className="wc-selected-meta">
                <HeatBadge heat={selectedInfo.heat} />
                <span className="wc-selected-tip">已准备好生成你的第一条学习路线</span>
              </div>
            </>
          ) : (
            <p className="wc-selected-empty">从下方选择一种语言，开始你的学习之旅。</p>
          )}
        </div>
      </div>

      <div className="wc-lang-wrap">
        {LANGUAGES.map((lang, i) => {
          const isSelected = selected === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              className={`wc-lang-row ${isSelected ? "wc-lang-row-selected" : ""}`}
              style={{
                animationDelay: `${i * 40}ms`,
                ...(isSelected ? ({ "--wc-accent": lang.color } as CSSProperties) : {}),
              }}
              onClick={() => setSelected(lang.id)}
            >
              {isSelected && (
                <div className="wc-check" style={{ background: "var(--wc-accent)" }}>
                  ✓
                </div>
              )}

              <div className="wc-lang-main">
                <LangIcon lang={lang} />
                <div className="wc-lang-copy">
                  <div className="wc-lang-title-row">
                    <div className="wc-card-name">{lang.name}</div>
                    <HeatBadge heat={lang.heat} />
                  </div>
                  <div className="wc-card-desc">{lang.desc}</div>
                </div>
              </div>
              <span className="wc-lang-arrow" aria-hidden>→</span>
            </button>
          );
        })}
      </div>

      <div className={`wc-footer ${selected ? "wc-footer-visible" : ""}`}>
        <button
          className="wc-start-btn"
          disabled={!selected}
          onClick={handleStart}
        >
          开始我的 {selectedInfo?.name ?? "——"} 学习之旅 →
        </button>
      </div>
    </div>
  );
}
