import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const COLORS = ['#10b981', '#3565ff', '#a855f7', '#f59e0b', '#f43f5e'];

const TOOLTIP_STYLE = {
  background: 'rgba(15, 23, 42, 0.92)',
  border: 'none',
  borderRadius: 12,
  color: '#f8fafc',
  fontSize: 12,
};

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div
      style={TOOLTIP_STYLE}
      className="px-3 py-2 shadow-lg"
    >
      <p className="font-semibold">Risk {item.bucket}</p>
      <p>{item.count.toLocaleString()} transactions</p>
      <p className="text-slate-300">{item.percentage?.toFixed(1)}%</p>
    </div>
  );
}

export default function RiskDistributionChart({
  data = [],
  height = 260,
  variant = 'bar',
}) {
  const normalized = useMemo(() => {
    const total = data.reduce((sum, row) => sum + (row.count || 0), 0);
    return data.map((row) => ({
      ...row,
      percentage:
        row.percentage !== undefined
          ? row.percentage
          : total
            ? (row.count / total) * 100
            : 0,
    }));
  }, [data]);

  if (variant === 'donut') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={normalized}
            dataKey="count"
            nameKey="bucket"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={3}
            strokeWidth={0}
          >
            {normalized.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={normalized} margin={{ top: 10, right: 12, bottom: 0, left: -10 }}>
        <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
        <XAxis
          dataKey="bucket"
          tick={{ fontSize: 11, fill: 'currentColor' }}
          stroke="rgba(148,163,184,0.5)"
        />
        <YAxis tick={{ fontSize: 11, fill: 'currentColor' }} stroke="rgba(148,163,184,0.5)" />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="count" radius={[10, 10, 0, 0]}>
          {normalized.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
