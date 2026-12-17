import { useEffect, useMemo, useRef, useState, type RefObject } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onGenerate: (topic: string, level: "beginner" | "intermediate" | "advanced") => Promise<void>;
  busy?: boolean;
  error?: string | null;
  initialTopic?: string;
  initialLevel?: "beginner" | "intermediate" | "advanced";
  anchorRef?: RefObject<HTMLElement | null>;
  placement?: "start" | "end";
};

const TOPIC_SUGGESTIONS = ["Kaggle 竞赛", "机器学习工程化", "深度学习入门", "MLOps", "数据分析"] as const;

const LEVEL_OPTIONS = [
  {
    value: "beginner" as const,
    label: "初学者",
    desc: "先搭骨架，补齐基础概念和最小可运行案例。"
  },
  {
    value: "intermediate" as const,
    label: "中级",
    desc: "聚焦实战策略、验证方法和稳定提分技巧。"
  },
  {
    value: "advanced" as const,
    label: "高级",
    desc: "强调系统化优化、工程化落地和能力上限。"
  }
];

export default function AIGenerateModal({
  open,
  onClose,
  onGenerate,
  busy,
  error,
  initialTopic,
  initialLevel,
  anchorRef,
  placement = "start"
}: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const canSubmit = useMemo(() => topic.trim().length > 0 && !busy, [topic, busy]);
  const topicId = "sf_ai_topic";

  useEffect(() => {
    if (!open) return;
    setTopic(initialTopic ?? "");
    setLevel(initialLevel ?? "beginner");
  }, [open, initialTopic, initialLevel]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (rootRef.current?.contains(target)) return;
      if (anchorRef?.current?.contains(target)) return;
      onClose();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [anchorRef, onClose, open]);

  if (!open) return null;

  return (
    <div
      ref={rootRef}
      className={`ai-popover ai-popover--${placement}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="ai-popover-title"
    >
      <div className="ai-popover__arrow" aria-hidden />

      <div className="ai-popover__shell">
        <div className="ai-popover__glow ai-popover__glow--a" />
        <div className="ai-popover__glow ai-popover__glow--b" />

        <div className="ai-popover__head">
          <div className="ai-popover__copy">
            <div className="ai-popover__eyebrow">AI Path Builder</div>
            <h2 id="ai-popover-title" className="ai-popover__title">
              先说下你想学什么
            </h2>
            <p className="ai-popover__subtitle">
              回答几个小问题，我会按你的目标拆出 8-12 个阶段，并给出更适合当前水平的学习节奏。
            </p>
          </div>

          <button className="ai-popover__close" onClick={onClose} disabled={busy} type="button" aria-label="关闭">
            关闭
          </button>
        </div>

        <div className="ai-popover__meta">
          <span className="ai-popover__chip">目标导向</span>
          <span className="ai-popover__chip">自动拆阶段</span>
          <span className="ai-popover__chip">附带资源建议</span>
        </div>

        {error ? <div className="ai-popover__error">{error}</div> : null}

        <form
          className="ai-popover__form"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!canSubmit) return;
            await onGenerate(topic.trim(), level);
          }}
        >
          <div className="ai-popover__field">
            <label className="ai-popover__label" htmlFor={topicId}>
              你现在最想解决什么
            </label>
            <input
              ref={inputRef}
              id={topicId}
              name="topic"
              className="ai-popover__input"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="例如：Kaggle 竞赛 / 转机器学习工程师 / 深度学习入门"
            />
            <div className="ai-popover__hint">建议写成“方向 + 场景”，路线会更具体。</div>
          </div>

          <div className="ai-popover__field">
            <div className="ai-popover__label">给你几个常见方向</div>
            <div className="ai-popover__suggestions">
              {TOPIC_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`ai-popover__suggestion ${topic === item ? "ai-popover__suggestion--active" : ""}`}
                  disabled={busy}
                  onClick={() => setTopic(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-popover__field">
            <div className="ai-popover__label">你的当前难度</div>
            <div className="ai-popover__levels">
              {LEVEL_OPTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`ai-popover__level ${level === item.value ? "ai-popover__level--active" : ""}`}
                  onClick={() => setLevel(item.value)}
                  disabled={busy}
                >
                  <span className="ai-popover__level-label">{item.label}</span>
                  <span className="ai-popover__level-desc">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="ai-popover__footer">
            <div className="ai-popover__note">
              {busy ? "正在整理你的学习阶段和节奏..." : "生成后会直接进入新的路线详情页。"}
            </div>
            <button className="ai-popover__submit" disabled={!canSubmit} type="submit">
              {busy ? "生成中..." : "生成路线"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
