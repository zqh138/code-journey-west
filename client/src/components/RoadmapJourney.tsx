type Resource = {
  id: string;
  title: string;
  url: string;
  type: string;
};

type RoadmapNode = {
  id: string;
  label: string;
  description: string | null;
  status: "pending" | "in_progress" | "done" | string;
  estimatedDays?: number | null;
  resources: Resource[];
};

type Props = {
  nodes: RoadmapNode[];
  selectedNodeId: string | null;
  busy?: boolean;
  onSelectNodeId: (id: string) => void;
  onUpdateStatus: (payload: { nodeId: string; status: "pending" | "in_progress" | "done" }) => Promise<void>;
};

const STATUS_ORDER = ["pending", "in_progress", "done"] as const;

const STATUS_META = {
  pending: {
    label: "待开始",
    tone: "pending",
    blurb: "先做预习和资料收集，给后续阶段打底。"
  },
  in_progress: {
    label: "推进中",
    tone: "active",
    blurb: "这是当前主线，建议优先投入时间。"
  },
  done: {
    label: "已完成",
    tone: "done",
    blurb: "这个阶段已经点亮，可以继续推进下一站。"
  }
} as const;

function getStatusMeta(status: string) {
  return STATUS_META[status as keyof typeof STATUS_META] ?? STATUS_META.pending;
}

function getResourceTypeLabel(type: string) {
  if (type === "video") return "视频";
  if (type === "book") return "书籍";
  return "文章";
}

export default function RoadmapJourney({ nodes, selectedNodeId, busy, onSelectNodeId, onUpdateStatus }: Props) {
  return (
    <div className="roadmap-journey">
      <div className="roadmap-journey__list">
        {nodes.map((node, index) => {
          const status = getStatusMeta(node.status);
          const selected = node.id === selectedNodeId;

          return (
            <div key={node.id} className="roadmap-journey-item">
              <div className="roadmap-journey-rail" aria-hidden>
                <div className={`roadmap-journey-rail__dot roadmap-journey-rail__dot--${status.tone}`}>
                  {String(index + 1).padStart(2, "0")}
                </div>
                {index < nodes.length - 1 ? (
                  <div className={`roadmap-journey-rail__line roadmap-journey-rail__line--${status.tone}`} />
                ) : null}
              </div>

              <article
                className={[
                  "roadmap-journey-card",
                  `roadmap-journey-card--${status.tone}`,
                  selected ? "roadmap-journey-card--selected" : ""
                ].join(" ")}
              >
                <button type="button" className="roadmap-journey-card__summary" onClick={() => onSelectNodeId(node.id)}>
                  <div className="roadmap-journey-card__top">
                    <div className="roadmap-journey-card__heading">
                      <div className="roadmap-journey-card__stage">Stage {String(index + 1).padStart(2, "0")}</div>
                      <h3 className="roadmap-journey-card__title">{node.label}</h3>
                    </div>

                    <div className="roadmap-journey-card__badges">
                      <span className={`roadmap-journey-status roadmap-journey-status--${status.tone}`}>{status.label}</span>
                      <span className="roadmap-journey-chip">
                        {typeof node.estimatedDays === "number" ? `${node.estimatedDays} 天` : "弹性节奏"}
                      </span>
                    </div>
                  </div>

                  <p className="roadmap-journey-card__desc">{node.description ?? status.blurb}</p>

                  <div className="roadmap-journey-card__meta">
                    <span>{node.resources.length} 个资源</span>
                    <span>{selected ? "已展开详情" : "点击展开详情"}</span>
                  </div>

                  {!selected && node.resources.length > 0 ? (
                    <div className="roadmap-journey-card__preview">
                      {node.resources.slice(0, 3).map((resource) => (
                        <span key={resource.id} className="roadmap-journey-chip roadmap-journey-chip--ghost">
                          {getResourceTypeLabel(resource.type)} · {resource.title}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </button>

                {selected ? (
                  <div className="roadmap-journey-card__detail">
                    <div className="roadmap-journey-card__detail-head">
                      <div className="roadmap-journey-card__detail-copy">
                        <div className="roadmap-journey-card__detail-label">阶段操作</div>
                        <div className="roadmap-journey-card__detail-note">在这里切换状态并直接查看相关资源。</div>
                      </div>

                      <div className="roadmap-journey-card__actions">
                        {STATUS_ORDER.map((nextStatus) => (
                          <button
                            key={nextStatus}
                            type="button"
                            className={[
                              "roadmap-journey-action",
                              node.status === nextStatus ? "roadmap-journey-action--active" : ""
                            ].join(" ")}
                            disabled={busy}
                            onClick={async () => {
                              await onUpdateStatus({ nodeId: node.id, status: nextStatus });
                            }}
                          >
                            {getStatusMeta(nextStatus).label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="roadmap-journey-resources">
                      {node.resources.length === 0 ? (
                        <div className="roadmap-empty-state roadmap-empty-state--compact">这个阶段暂时没有挂载资源。</div>
                      ) : (
                        node.resources.map((resource) => (
                          <a key={resource.id} className="roadmap-journey-resource" href={resource.url} target="_blank" rel="noreferrer">
                            <span className="roadmap-journey-resource__type">{getResourceTypeLabel(resource.type)}</span>
                            <strong>{resource.title}</strong>
                            <span className="roadmap-journey-resource__arrow">Open</span>
                          </a>
                        ))
                      )}
                    </div>
                  </div>
                ) : null}
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}
