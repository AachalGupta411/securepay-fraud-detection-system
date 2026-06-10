import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { CommandPanel } from './CommandPanel.jsx';

const COLORS = ['#10b981', '#3b82f6', '#a855f7', '#f59e0b', '#f43f5e'];

const TOOLTIP = {
  background: 'rgba(10, 16, 32, 0.95)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 10,
  color: '#f8fafc',
  fontSize: 11,
};

export default function CommandRiskDonut({ data = [] }) {
  const chartData = data.map((d) => ({
    name: `Risk ${d.bucket}`,
    value: d.count,
    pct: d.percentage,
  }));

  return (
    <CommandPanel title="Risk Distribution" subtitle="Score category breakdown" glow delay={0.2}>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={78}
            paddingAngle={3}
            strokeWidth={0}
          >
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={TOOLTIP}
            formatter={(v, name, entry) => [
              `${v.toLocaleString()} (${entry.payload.pct?.toFixed(1)}%)`,
              name,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {data.slice(0, 4).map((d, i) => (
          <div key={d.bucket} className="flex items-center gap-2 text-[10px]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="text-slate-400">
              {d.bucket}: <span className="text-slate-200">{d.percentage?.toFixed(0)}%</span>
            </span>
          </div>
        ))}
      </div>
    </CommandPanel>
  );
}
