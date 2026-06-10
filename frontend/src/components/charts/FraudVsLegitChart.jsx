import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';

const COLORS = ['#10b981', '#f59e0b', '#f43f5e'];

const TOOLTIP_STYLE = {
  background: 'rgba(15, 23, 42, 0.92)',
  border: 'none',
  borderRadius: 12,
  color: '#f8fafc',
  fontSize: 12,
};

export default function FraudVsLegitChart({ stats, height = 260 }) {
  if (!stats) return null;
  const data = [
    { name: 'Safe', value: stats.safe_transactions || 0 },
    { name: 'Suspicious', value: stats.suspicious_transactions || 0 },
    { name: 'Fraud', value: stats.fraudulent_transactions || 0 },
  ];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={95}
          paddingAngle={4}
          strokeWidth={0}
          label={(entry) => `${entry.name}: ${entry.value.toLocaleString()}`}
        >
          {data.map((_, idx) => (
            <Cell key={`cell-${idx}`} fill={COLORS[idx]} />
          ))}
        </Pie>
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: 12, color: 'currentColor' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
