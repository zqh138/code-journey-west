import { Pie, PieChart, ResponsiveContainer, Cell } from "recharts";

type Props = {
  done: number;
  total: number;
};

export default function ProgressChart({ done, total }: Props) {
  const pending = Math.max(0, total - done);
  const data = [
    { name: "done", value: done },
    { name: "pending", value: pending }
  ];

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold">Progress</div>
        <div className="text-sm font-mono text-white/60">
          {done}/{total}
        </div>
      </div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={55} outerRadius={75} paddingAngle={3}>
              <Cell fill="#22C55E" />
              <Cell fill="#e2e6ef" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

