export type ProjectRadar = {
  tech: number;
  volume: number;
  breadth: number;
  practicality: number;
  fun: number;
};

const LABELS = ["技术难度", "代码量", "知识广度", "实用性", "趣味性"];
/** 顶点从正上开始顺时针（SVG y 向下） */
const ANGLES = [-90, -18, 54, 126, 198].map((d) => (d * Math.PI) / 180);

export default function ProjectRadarChart({ radar }: { radar: ProjectRadar }) {
  const vals = [radar.tech, radar.volume, radar.breadth, radar.practicality, radar.fun];
  const cx = 90;
  const cy = 90;
  const R = 58;
  const grid = [1, 2, 3, 4, 5].map((k) => {
    const pts = ANGLES.map((a) => {
      const rr = (R * k) / 5;
      return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
    }).join(" ");
    return <polygon key={k} points={pts} fill="none" stroke="var(--border)" strokeWidth="1" />;
  });
  const dataPts = ANGLES.map((a, i) => {
    const rr = (R * vals[i]!) / 5;
    return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
  }).join(" ");
  const labelNodes = ANGLES.map((a, i) => {
    const lr = R + 22;
    const x = cx + lr * Math.cos(a);
    const y = cy + lr * Math.sin(a);
    return (
      <text
        key={LABELS[i]}
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-white/55 text-[10px] font-medium"
      >
        {LABELS[i]}
      </text>
    );
  });
  return (
    <div className="flex flex-col items-center">
      <div className="text-xs uppercase tracking-[0.16em] text-brand-200/80 mb-2">项目难度雷达</div>
      <svg width="180" height="180" viewBox="0 0 180 180" className="drop-shadow-[0_0_12px_rgba(99,102,241,0.25)]">
        {grid}
        <polygon points={dataPts} fill="rgba(99,102,241,0.22)" stroke="#a78bfa" strokeWidth="2" strokeLinejoin="round" />
        {ANGLES.map((a, i) => {
          const rr = (R * vals[i]!) / 5;
          const x = cx + rr * Math.cos(a);
          const y = cy + rr * Math.sin(a);
          return <circle key={i} cx={x} cy={y} r="3.5" fill="#e9d5ff" stroke="#6366f1" strokeWidth="1" />;
        })}
        {labelNodes}
      </svg>
      <div className="mt-2 text-[11px] text-white/45 font-mono text-center max-w-[200px]">
        1–5 星：中心为低，外圈为高
      </div>
    </div>
  );
}
